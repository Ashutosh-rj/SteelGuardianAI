from typing import List, Dict, Any, Optional
from rank_bm25 import BM25Okapi
import numpy as np
from app.rag.chromadb_client import chroma_client
import logging

logger = logging.getLogger(__name__)

class HybridRetriever:
    """
    Implements a Hybrid Retrieval pattern.
    Fuses dense vector search (ChromaDB + BAAI/bge) with sparse keyword search (BM25)
    using Reciprocal Rank Fusion (RRF).
    """
    def __init__(self, collection_name: str = "knowledge_base"):
        self.collection_name = collection_name
        # Keep an in-memory copy of documents for BM25
        # In a production distributed system, Elasticsearch would be used instead
        self.documents = []
        self.metadatas = []
        self.bm25 = None
        
        self._initialize_bm25()

    def _initialize_bm25(self):
        """Fetch all docs from Chroma to build the BM25 index locally."""
        try:
            collection = chroma_client.get_or_create_collection(self.collection_name)
            # Fetch all. If large, you'd batch this. For SOPs, usually fits in memory.
            all_data = collection.get(include=["documents", "metadatas"])
            
            if all_data and all_data["documents"]:
                self.documents = all_data["documents"]
                self.metadatas = all_data["metadatas"]
                
                # Tokenize for BM25
                tokenized_corpus = [doc.lower().split(" ") for doc in self.documents]
                self.bm25 = BM25Okapi(tokenized_corpus)
                logger.info(f"Initialized BM25 with {len(self.documents)} documents.")
            else:
                logger.warning("No documents found in ChromaDB to initialize BM25.")
        except Exception as e:
            logger.error(f"Failed to initialize BM25: {e}")

    def _reciprocal_rank_fusion(self, 
                                dense_results: List[int], 
                                sparse_results: List[int], 
                                k: int = 60) -> List[int]:
        """
        Combines two ranked lists using Reciprocal Rank Fusion (RRF).
        score = 1 / (k + rank)
        """
        rrf_scores = {}
        
        for rank, doc_idx in enumerate(dense_results):
            if doc_idx not in rrf_scores:
                rrf_scores[doc_idx] = 0.0
            rrf_scores[doc_idx] += 1.0 / (k + rank + 1)
            
        for rank, doc_idx in enumerate(sparse_results):
            if doc_idx not in rrf_scores:
                rrf_scores[doc_idx] = 0.0
            rrf_scores[doc_idx] += 1.0 / (k + rank + 1)
            
        # Sort by RRF score descending
        sorted_indices = sorted(rrf_scores.keys(), key=lambda x: rrf_scores[x], reverse=True)
        return sorted_indices

    def search(self, 
               query: str, 
               top_k: int = 5, 
               metadata_filter: Optional[Dict[str, Any]] = None,
               alpha: float = 0.5) -> List[Dict[str, Any]]:
        """
        Executes a hybrid search.
        alpha=1.0 means dense only, alpha=0.0 means sparse only.
        """
        # 1. Dense Retrieval
        dense_response = chroma_client.query_collection(
            collection_name=self.collection_name,
            query_text=query,
            n_results=top_k * 2, # Fetch more for fusion
            where=metadata_filter
        )
        
        # We need to map dense results back to our local index to fuse
        dense_indices = []
        if dense_response and dense_response["documents"] and len(dense_response["documents"][0]) > 0:
            dense_docs = dense_response["documents"][0]
            for doc in dense_docs:
                try:
                    idx = self.documents.index(doc)
                    dense_indices.append(idx)
                except ValueError:
                    pass
                    
        # 2. Sparse Retrieval (BM25)
        sparse_indices = []
        if self.bm25:
            tokenized_query = query.lower().split(" ")
            # Get scores
            bm25_scores = self.bm25.get_scores(tokenized_query)
            # Apply basic metadata filtering manually if provided
            if metadata_filter:
                for i, meta in enumerate(self.metadatas):
                    for k, v in metadata_filter.items():
                        if meta.get(k) != v:
                            bm25_scores[i] = 0.0
                            break
                            
            # Get top indices
            sparse_indices = np.argsort(bm25_scores)[::-1][:top_k * 2].tolist()
            # Filter out zero scores
            sparse_indices = [idx for idx in sparse_indices if bm25_scores[idx] > 0]
            
        # 3. Fuse Results
        if alpha == 1.0 or not sparse_indices:
            final_indices = dense_indices[:top_k]
        elif alpha == 0.0 or not dense_indices:
            final_indices = sparse_indices[:top_k]
        else:
            final_indices = self._reciprocal_rank_fusion(dense_indices, sparse_indices)[:top_k]
            
        # 4. Format Output
        results = []
        for idx in final_indices:
            results.append({
                "content": self.documents[idx],
                "metadata": self.metadatas[idx] if idx < len(self.metadatas) else {}
            })
            
        return results

# Singleton for easy injection
retriever = HybridRetriever()
