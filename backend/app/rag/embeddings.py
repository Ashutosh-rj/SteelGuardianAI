from typing import List, Union
from sentence_transformers import SentenceTransformer
import torch
import logging

logger = logging.getLogger(__name__)

class EmbeddingPipeline:
    """
    Singleton wrapper for the BAAI/bge-large-en-v1.5 embedding model.
    Optimized for CPU/GPU inference depending on availability.
    """
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(EmbeddingPipeline, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.model_name = "BAAI/bge-large-en-v1.5"
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Loading {self.model_name} on {self.device}...")
        
        # Load the model
        self.model = SentenceTransformer(self.model_name, device=self.device)
        
        # In BGE models, standard instruction for retrieval queries
        self.query_instruction = "Represent this sentence for searching relevant passages: "

    def embed_documents(self, texts: List[str], batch_size: int = 32) -> List[List[float]]:
        """
        Embed a list of documents (passages). 
        No instruction prefix needed for documents in BGE.
        """
        embeddings = self.model.encode(
            texts, 
            batch_size=batch_size, 
            normalize_embeddings=True,
            show_progress_bar=False,
            device=self.device
        )
        return embeddings.tolist()

    def embed_query(self, text: str) -> List[float]:
        """
        Embed a search query. 
        BGE requires the instruction prefix for queries to achieve optimal performance.
        """
        query = f"{self.query_instruction}{text}"
        embedding = self.model.encode(
            [query],
            normalize_embeddings=True,
            show_progress_bar=False,
            device=self.device
        )[0]
        return embedding.tolist()

# Global instance for easy import
embedding_pipeline = EmbeddingPipeline()
