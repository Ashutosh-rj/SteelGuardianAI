import chromadb
from chromadb.config import Settings
import logging
from typing import List, Dict, Any, Optional
from app.core.config import settings
from app.rag.embeddings import embedding_pipeline

logger = logging.getLogger(__name__)

class ChromaDBClient:
    """
    Client for interacting with ChromaDB. 
    Manages connections, collections, and handles the embedding pipeline automatically.
    """
    def __init__(self):
        self.host = settings.CHROMADB_HOST
        self.port = settings.CHROMADB_PORT
        
        try:
            self.client = chromadb.HttpClient(
                host=self.host,
                port=self.port,
                settings=Settings(
                    allow_reset=True,
                    anonymized_telemetry=False
                )
            )
            logger.info(f"Connected to ChromaDB at {self.host}:{self.port}")
        except Exception as e:
            logger.error(f"Failed to connect to ChromaDB: {e}")
            self.client = None

    def get_or_create_collection(self, collection_name: str = "knowledge_base"):
        """Retrieves or creates a collection using default cosine similarity."""
        if not self.client:
            raise ConnectionError("ChromaDB client is not connected.")
            
        return self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"}
        )

    def upsert_documents(self, 
                         collection_name: str, 
                         documents: List[str], 
                         metadatas: List[Dict[str, Any]], 
                         ids: List[str]):
        """
        Embeds documents using BAAI/bge and upserts them into ChromaDB.
        """
        collection = self.get_or_create_collection(collection_name)
        
        logger.info(f"Embedding {len(documents)} documents for collection '{collection_name}'...")
        embeddings = embedding_pipeline.embed_documents(documents)
        
        logger.info("Upserting into ChromaDB...")
        collection.upsert(
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=ids
        )
        logger.info("Upsert complete.")

    def query_collection(self, 
                         collection_name: str, 
                         query_text: str, 
                         n_results: int = 5, 
                         where: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Embeds the search query using BAAI/bge (with instruction prefix) and retrieves top-k results.
        Allows for metadata filtering via the 'where' clause.
        """
        collection = self.get_or_create_collection(collection_name)
        
        # Embed query with prefix
        query_embedding = embedding_pipeline.embed_query(query_text)
        
        # Query ChromaDB
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where=where,
            include=["documents", "metadatas", "distances"]
        )
        
        return results

# Singleton instance
chroma_client = ChromaDBClient()
