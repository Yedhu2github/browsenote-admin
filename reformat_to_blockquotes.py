import os
import re
import sys

def reformat_file(file_path):
    with open(file_path, 'r') as f:
        content = f.read()

    if "> ###" in content:
        return False

    # Extract frontmatter
    frontmatter_match = re.match(r'^(---\n.*?\n---\n)', content, re.DOTALL)
    frontmatter = frontmatter_match.group(1) if frontmatter_match else ""
    
    body = content[len(frontmatter):] if frontmatter else content

    # Split into sections by headers
    sections = re.split(r'^(#+ .*)$', body, flags=re.MULTILINE)
    
    new_body = ""
    for section in sections:
        if not section.strip():
            continue
        if section.startswith('#'):
            new_body += section + "\n"
            continue
            
        # Process bullet points in this section
        # We look for blocks starting with * ** and ending before the next * ** or end of section
        blocks = re.split(r'^\*\s+\*\*', section, flags=re.MULTILINE)
        
        new_section = blocks[0] # Anything before the first bullet
        for block in blocks[1:]:
            # block looks like: Title**: Summary\n  - **Date**: ...\n  - **Ref**: ...\n  - **Images**: ...
            match = re.match(r'^(.*?)\*\*:\s*(.*?)\s*-\s+\*\*Date\*\*:\s*(.*?)\s*-\s+\*\*Ref\*\*:\s*(.*?)\s*-\s+\*\*Images\*\*:\s*(.*?)(?=\n\n|\n$|$)', block, re.DOTALL)
            if match:
                title = match.group(1).strip()
                summary = match.group(2).strip()
                date = match.group(3).strip()
                ref = match.group(4).strip()
                images = match.group(5).strip()
                
                new_section += f"> ### {title}\n"
                new_section += f"> {summary}\n"
                new_section += f">\n"
                new_section += f"> **Date**: {date}\n"
                new_section += f"> **Ref**: {ref}\n"
                new_section += f"> **Images**: {images}\n\n"
            else:
                # If it didn't match perfectly, put it back as a bullet for now or log it
                new_section += "* **" + block
                
        new_body += new_section

    with open(file_path, 'w') as f:
        f.write(frontmatter + new_body.strip() + "\n")
    return True

if __name__ == "__main__":
    files = sys.argv[1:]
    updated = 0
    for f in files:
        if reformat_file(f):
            print(f"Updated: {f}")
            updated += 1
    print(f"Total: {updated}")
