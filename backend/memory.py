import chromadb
from chromadb.utils import embedding_functions
import os
from datetime import datetime

# Initialize ChromaDB client
chroma_client = chromadb.PersistentClient(path="./chroma_db")

# Use default embedding function
embedding_func = embedding_functions.DefaultEmbeddingFunction()

# Get or create collection
collection = chroma_client.get_or_create_collection(
    name="competitor_memory",
    embedding_function=embedding_func
)

def store_in_memory(competitor_name: str, event_type: str, content: str):
    try:
        doc_id = f"{competitor_name}_{event_type}_{datetime.utcnow().timestamp()}"
        
        collection.add(
            documents=[content],
            metadatas=[{
                "competitor": competitor_name,
                "event_type": event_type,
                "timestamp": str(datetime.utcnow())
            }],
            ids=[doc_id]
        )
        return {"success": True, "id": doc_id}
    except Exception as e:
        return {"success": False, "error": str(e)}

def search_memory(query: str, competitor_name: str = None, n_results: int = 5) -> list:
    try:
        where_filter = None
        if competitor_name:
            where_filter = {"competitor": competitor_name}

        results = collection.query(
            query_texts=[query],
            n_results=n_results,
            where=where_filter
        )

        memories = []
        for i, doc in enumerate(results["documents"][0]):
            memories.append({
                "content": doc,
                "metadata": results["metadatas"][0][i],
            })
        return memories

    except Exception as e:
        return []

def get_all_memories(competitor_name: str = None) -> list:
    try:
        if competitor_name:
            results = collection.get(
                where={"competitor": competitor_name}
            )
        else:
            results = collection.get()

        memories = []
        for i, doc in enumerate(results["documents"]):
            memories.append({
                "content": doc,
                "metadata": results["metadatas"][i]
            })
        return memories

    except Exception as e:
        return []