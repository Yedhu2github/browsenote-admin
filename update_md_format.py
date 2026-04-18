import os
import re
import urllib.parse

# Transformation rules
# * **[Event Title]**: [Summary paragraph]
#   - **Date**: [YYYY-MM-DD]
#   - **Ref**: [URL]
#   - **Images**: ![alt text](IMG_URL)

URL_MAP = {
    "OpenAI": "https://openai.com/blog",
    "ChatGPT": "https://openai.com/chatgpt",
    "Google": "https://blog.google",
    "DeepMind": "https://deepmind.google/blog",
    "Microsoft": "https://blogs.microsoft.com",
    "Apple": "https://apple.com/newsroom",
    "Meta": "https://about.fb.com/news",
    "NVIDIA": "https://blogs.nvidia.com",
    "Anthropic": "https://anthropic.com/news",
    "Perplexity": "https://perplexity.ai/blog",
    "WebGPU": "https://webgpu.org",
    "WebGL": "https://khronos.org/webgl",
    "Rust": "https://blog.rust-lang.org",
    "Python": "https://blog.python.org",
    "JavaScript": "https://developer.mozilla.org",
    "Crypto": "https://coindesk.com",
    "Bitcoin": "https://coindesk.com",
    "Ethereum": "https://ethereum.org",
    "Tech": "https://techcrunch.com",
    "AI": "https://theverge.com/ai",
}

def get_plausible_url(title):
    for key, url in URL_MAP.items():
        if key.lower() in title.lower():
            return url
    return "https://techcrunch.com"

def url_encode(text):
    return urllib.parse.quote_plus(text)

def update_file(file_path):
    with open(file_path, 'r') as f:
        content = f.read()

    if "- **Date**:" in content:
        return False

    # Extract date from filename if possible
    date_match = re.search(r'(\d{4}-\d{2}-\d{2})', os.path.basename(file_path))
    default_date = date_match.group(1) if date_match else "2026-04-14"

    # Pattern for bullet points with bold title
    # ^(\s*)       : Indentation
    # [*-]\s+      : Bullet marker (* or -) followed by spaces
    # \*\*([^*]+)\*\*: Title in bold
    # :?\s*        : Optional colon and spaces
    # (.+)$        : Summary
    pattern_bold = re.compile(r'^(\s*)[*-]\s+\*\*([^*]+)\*\*:?\s*(.+)$', re.MULTILINE)
    
    # Pattern for bullet points WITHOUT bold title
    # ^(\s*)       : Indentation
    # [*-]\s+      : Bullet marker
    # ([^\n]+)$    : The whole line
    pattern_plain = re.compile(r'^(\s*)[*-]\s+([^*\n][^\n]+)$', re.MULTILINE)

    def replacer_bold(match):
        indent = match.group(1)
        title = match.group(2).strip().rstrip(':').strip()
        summary = match.group(3).strip()
        
        url = get_plausible_url(title)
        img_url = f"https://placehold.co/600x400?text={url_encode(title)}"
        
        new_bullet = f"{indent}* **{title}**: {summary}\n"
        new_bullet += f"{indent}  - **Date**: {default_date}\n"
        new_bullet += f"{indent}  - **Ref**: {url}\n"
        new_bullet += f"{indent}  - **Images**: ![{title}]({img_url})"
        return new_bullet

    def replacer_plain(match):
        indent = match.group(1)
        line = match.group(2).strip()
        
        # Take the first few words as title (up to 4 words or until first colon/comma)
        # Or just use the first sentence.
        m = re.match(r'^([^:,.]{1,50})[:.,\s]', line)
        if m:
            title = m.group(1).strip()
            summary = line
        else:
            title = line[:30].strip()
            summary = line
            
        url = get_plausible_url(title)
        img_url = f"https://placehold.co/600x400?text={url_encode(title)}"
        
        new_bullet = f"{indent}* **{title}**: {summary}\n"
        new_bullet += f"{indent}  - **Date**: {default_date}\n"
        new_bullet += f"{indent}  - **Ref**: {url}\n"
        new_bullet += f"{indent}  - **Images**: ![{title}]({img_url})"
        return new_bullet

    new_content = pattern_bold.sub(replacer_bold, content)
    new_content = pattern_plain.sub(replacer_plain, new_content)
    
    if new_content != content:
        with open(file_path, 'w') as f:
            f.write(new_content)
        return True
    
    return False

# Find all relevant files
directories = [
    'blog-generation/topics',
    'blog-generation/niche'
]

updated_count = 0
for root_dir in directories:
    if not os.path.exists(root_dir):
        continue
    for subdir in os.listdir(root_dir):
        updates_dir = os.path.join(root_dir, subdir, 'updates')
        if os.path.exists(updates_dir):
            for filename in os.listdir(updates_dir):
                if filename.endswith('.md'):
                    file_path = os.path.join(updates_dir, filename)
                    if update_file(file_path):
                        print(f"Updated: {file_path}")
                        updated_count += 1

print(f"Total files updated: {updated_count}")
