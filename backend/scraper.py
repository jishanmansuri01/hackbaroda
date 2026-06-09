import requests
from bs4 import BeautifulSoup
import hashlib

def scrape_website(url: str):
    try:
        # This header convinces the target website you are using a standard desktop Chrome browser
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9",
        }
        
        # Pass the headers and set a timeout so it doesn't hang forever
        response = requests.get(url, headers=headers, timeout=10)
        
        # If the site returns a error status (like 404), this jumps straight to the exception block
        response.raise_for_status() 
        
        soup = BeautifulSoup(response.text, "html.parser")
        
        # Clean out unneeded interactive content tags
        for element in soup(["script", "style", "nav", "footer", "header", "noscript"]):
            element.decompose()
            
        clean_text = " ".join(soup.get_text().split())
        text_hash = hashlib.sha256(clean_text.encode("utf-8")).hexdigest()
        
        return {
            "success": True,
            "content": clean_text,
            "hash": text_hash
        }
        
    except Exception as e:
        return {
            "success": False,
            "content": "",
            "hash": "",
            "error": str(e)
        }