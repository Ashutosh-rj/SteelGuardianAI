import pytest
from unittest.mock import patch, MagicMock
from app.rag.retriever import SOPRetriever

@pytest.mark.asyncio
@patch('app.rag.retriever.ChromaDBClient')
async def test_sop_retrieval(mock_chroma):
    # Mock chroma results
    mock_client = MagicMock()
    mock_client.query.return_value = {
        "documents": [["SOP for Furnace Temperature Issues"]],
        "metadatas": [[{"source": "sop_db", "relevance": 0.95}]],
        "distances": [[0.1]]
    }
    mock_chroma.return_value = mock_client
    
    retriever = SOPRetriever()
    results = await retriever.search("furnace overheating")
    
    assert len(results) > 0
    assert "Furnace Temperature" in results[0]["content"]
    assert results[0]["relevance_score"] >= 0.9
    
    mock_client.query.assert_called_once()
