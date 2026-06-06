import logging
from typing import Dict, Any
from app.rag.hybrid_retriever import retriever
from langchain_openai import ChatOpenAI
from langchain_core.prompts import PromptTemplate
from app.core.config import settings

logger = logging.getLogger(__name__)

async def knowledge_retrieval_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 3: Knowledge Retrieval Agent.
    Runs in parallel with Failure Prediction Agent.
    Responsibilities:
    - Analyzes conversation history and current anomalies.
    - Uses the HybridRetriever (ChromaDB + BM25) to find relevant SOPs, manuals, and historical fixes.
    - Condenses retrieved information using an LLM.
    """
    logger.info(f"[{state['equipment_id']}] Running knowledge_retrieval_agent...")
    
    try:
        # Construct search query from conversation and anomalies
        query_parts = []
        
        # Add recent conversation context
        history = state.get("conversation_history", [])
        if history:
            last_msg = history[-1].get("content", "")
            query_parts.append(last_msg)
            
        # Add anomaly context
        anomalies = state.get("anomalies_detected", [])
        for anomaly in anomalies:
            if "feature_contributions" in anomaly: # SHAP
                query_parts.append(anomaly.get("explanation", ""))
            elif "type" in anomaly: # Rule based
                query_parts.append(f"Issue: {anomaly['type']} value: {anomaly.get('value')}")
            elif "z_anomaly" in anomaly: # ML anomaly
                query_parts.append("Anomalous sensor readings detected.")
                
        search_query = " ".join(query_parts)
        
        if not search_query.strip():
            logger.info("No query context available for knowledge retrieval. Skipping.")
            return {
                **state,
                "current_phase": "knowledge_retrieved"
            }
            
        logger.info(f"Executing hybrid search for query: '{search_query[:50]}...'")
        
        # Retrieve top 3 documents
        raw_docs = retriever.search(query=search_query, top_k=3, alpha=0.5)
        
        if not raw_docs:
            logger.info("No relevant documents found in knowledge base.")
            return {
                **state,
                "current_phase": "knowledge_retrieved"
            }
            
        # Optional: Use LLM to condense documents to exact relevant paragraphs
        # If no API key, just pass raw content
        condensed_docs = []
        
        if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "sk-dummy":
            llm = ChatOpenAI(temperature=0, model="gpt-4o-mini", api_key=settings.OPENAI_API_KEY)
            prompt = PromptTemplate.from_template(
                "You are an industrial engineering assistant.\n"
                "Extract the most critical sentences from the following document that relate to this issue: '{query}'\n\n"
                "Document:\n{doc}"
            )
            
            for doc in raw_docs:
                try:
                    chain = prompt | llm
                    res = await chain.ainvoke({"query": search_query, "doc": doc["content"]})
                    condensed_docs.append({
                        "content": res.content,
                        "metadata": doc["metadata"]
                    })
                except Exception as e:
                    logger.warning(f"LLM summarization failed: {e}. Using raw text.")
                    condensed_docs.append(doc)
        else:
            condensed_docs = raw_docs
            
        # Append to state
        existing_docs = state.get("knowledge_docs", [])
        existing_docs.extend(condensed_docs)
        
        return {
            **state,
            "knowledge_docs": existing_docs,
            "current_phase": "knowledge_retrieved"
        }
        
    except Exception as e:
        logger.error(f"Error in knowledge_retrieval_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
