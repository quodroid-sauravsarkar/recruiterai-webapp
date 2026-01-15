#!/bin/bash
# RecruiterAI Backend Run Script

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  RecruiterAI Backend Server${NC}"
echo -e "${GREEN}======================================${NC}"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Creating virtual environment...${NC}"
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
pip install -r requirements.txt -q

# Check if database exists, if not run setup
python -c "
import os
import psycopg2
from dotenv import load_dotenv
load_dotenv()
try:
    conn = psycopg2.connect(
        dbname=os.getenv('DB_NAME', 'recruiterai_dev'),
        user=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'postgres'),
        host=os.getenv('DB_HOST', 'localhost'),
        port=os.getenv('DB_PORT', '5432')
    )
    conn.close()
    exit(0)
except:
    exit(1)
" 2>/dev/null

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}Database not found. Running setup...${NC}"
    python scripts/setup_database.py
fi

# Run the development server
echo -e "${GREEN}Starting development server...${NC}"
echo -e "${GREEN}API: http://localhost:8000/api/${NC}"
echo -e "${GREEN}Admin: http://localhost:8000/admin/${NC}"
echo ""

python manage.py runserver 0.0.0.0:8000
