import os
import re
import urllib.parse

def fix_double_colons(file_path):
    with open(file_path, 'r') as f:
        content = f.read()
    
    # Fix **Title:**: Summary or **Title:** Summary
    # and also remove the extra newline added by the previous script pass
    
    # regex to find the bold title with double colons
    pattern = re.compile(r'\*\*([^*:]+):\s*:\s*\*\*:?\s*', re.MULTILINE)
    new_content = pattern.sub(r'**\1**: ', content)
    
    # Another pattern for: **Title:**:
    pattern2 = re.compile(r'\*\*([^*]+):\*\*:', re.MULTILINE)
    new_content = pattern2.sub(r'**\1**:', new_content)
    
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

fixed_count = 0
for root_dir in directories:
    if not os.path.exists(root_dir):
        continue
    for subdir in os.listdir(root_dir):
        updates_dir = os.path.join(root_dir, subdir, 'updates')
        if os.path.exists(updates_dir):
            for filename in os.listdir(updates_dir):
                if filename.endswith('.md'):
                    file_path = os.path.join(updates_dir, filename)
                    if fix_double_colons(file_path):
                        print(f"Fixed: {file_path}")
                        fixed_count += 1

print(f"Total files fixed: {fixed_count}")
