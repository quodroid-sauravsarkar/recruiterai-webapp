#!/usr/bin/env python
"""
Database Setup Script for RecruiterAI
Creates the PostgreSQL database and runs migrations
"""

import os
import sys
import subprocess

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

DB_NAME = os.getenv('DB_NAME', 'recruiterai_dev')
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'postgres')
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = os.getenv('DB_PORT', '5432')


def create_database():
    """Create the PostgreSQL database if it doesn't exist"""
    import psycopg2
    from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

    print(f"Creating database: {DB_NAME}")

    try:
        # Connect to default 'postgres' database
        conn = psycopg2.connect(
            dbname='postgres',
            user=DB_USER,
            password=DB_PASSWORD,
            host=DB_HOST,
            port=DB_PORT
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()

        # Check if database exists
        cursor.execute(f"SELECT 1 FROM pg_database WHERE datname = '{DB_NAME}'")
        exists = cursor.fetchone()

        if not exists:
            cursor.execute(f'CREATE DATABASE {DB_NAME}')
            print(f"Database '{DB_NAME}' created successfully!")
        else:
            print(f"Database '{DB_NAME}' already exists.")

        cursor.close()
        conn.close()
        return True

    except psycopg2.Error as e:
        print(f"Error creating database: {e}")
        return False


def run_migrations():
    """Run Django migrations"""
    print("\nRunning Django migrations...")

    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    # Make migrations
    result = subprocess.run(
        [sys.executable, 'manage.py', 'makemigrations', 'recruiter'],
        cwd=backend_dir,
        capture_output=True,
        text=True
    )
    print(result.stdout)
    if result.returncode != 0:
        print(f"Error making migrations: {result.stderr}")
        return False

    # Apply migrations
    result = subprocess.run(
        [sys.executable, 'manage.py', 'migrate'],
        cwd=backend_dir,
        capture_output=True,
        text=True
    )
    print(result.stdout)
    if result.returncode != 0:
        print(f"Error applying migrations: {result.stderr}")
        return False

    print("Migrations completed successfully!")
    return True


def create_superuser():
    """Create a superuser for admin access"""
    print("\nCreating superuser...")

    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'recruiterai_backend.settings')

    import django
    django.setup()

    from recruiter.models import User

    email = 'admin@recruiterai.local'
    if not User.objects.filter(email=email).exists():
        User.objects.create_superuser(
            email=email,
            password='admin123',
            first_name='Admin',
            last_name='User'
        )
        print(f"Superuser created: {email} / admin123")
    else:
        print(f"Superuser {email} already exists.")


def create_demo_data():
    """Create demo tenant and sample data"""
    print("\nCreating demo data...")

    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'recruiterai_backend.settings')

    import django
    django.setup()

    from recruiter.models import Tenant, User, Job, Candidate

    # Create demo tenant
    tenant, created = Tenant.objects.get_or_create(
        subdomain='demo',
        defaults={
            'name': 'Demo Company',
            'is_active': True,
        }
    )
    if created:
        print(f"Created tenant: {tenant.name}")
    else:
        print(f"Tenant already exists: {tenant.name}")

    # Create demo recruiter
    recruiter, created = User.objects.get_or_create(
        email='recruiter@demo.recruiterai.local',
        defaults={
            'first_name': 'Demo',
            'last_name': 'Recruiter',
            'tenant': tenant,
            'role': 'recruiter',
            'is_active': True,
        }
    )
    if created:
        recruiter.set_password('demo123')
        recruiter.save()
        print(f"Created recruiter: {recruiter.email} / demo123")

    # Update admin user with tenant
    admin = User.objects.filter(email='admin@recruiterai.local').first()
    if admin and not admin.tenant:
        admin.tenant = tenant
        admin.save()
        print(f"Associated admin with tenant: {tenant.name}")

    # Create sample job
    job, created = Job.objects.get_or_create(
        tenant=tenant,
        title='Senior Software Engineer',
        defaults={
            'department': 'Engineering',
            'location': 'San Francisco, CA (Remote)',
            'employment_type': 'full_time',
            'experience_level': 'senior',
            'overview': 'We are looking for a Senior Software Engineer to join our growing team.',
            'responsibilities': '''- Design and implement scalable software solutions
- Lead technical discussions and code reviews
- Mentor junior engineers
- Collaborate with product and design teams''',
            'required_qualifications': '''- 5+ years of software engineering experience
- Strong proficiency in Python and JavaScript
- Experience with cloud platforms (AWS, GCP, or Azure)
- Excellent communication skills''',
            'created_by': recruiter,
            'interview_duration_minutes': 45,
        }
    )
    if created:
        print(f"Created sample job: {job.title}")

    # Create sample candidate
    candidate, created = Candidate.objects.get_or_create(
        tenant=tenant,
        email='john.doe@example.com',
        defaults={
            'first_name': 'John',
            'last_name': 'Doe',
            'current_company': 'Tech Corp',
            'current_role': 'Software Engineer',
            'years_of_experience': 6,
            'location': 'New York, NY',
            'source': 'direct',
        }
    )
    if created:
        print(f"Created sample candidate: {candidate.full_name}")

    print("\nDemo data created successfully!")


def main():
    """Main setup function"""
    print("=" * 50)
    print("RecruiterAI Database Setup")
    print("=" * 50)

    # Create database
    if not create_database():
        print("Failed to create database. Please ensure PostgreSQL is running.")
        sys.exit(1)

    # Run migrations
    if not run_migrations():
        print("Failed to run migrations.")
        sys.exit(1)

    # Create superuser
    create_superuser()

    # Create demo data
    create_demo_data()

    print("\n" + "=" * 50)
    print("Setup completed successfully!")
    print("=" * 50)
    print(f"\nDatabase: {DB_NAME}")
    print(f"Admin: admin@recruiterai.local / admin123")
    print(f"Demo Recruiter: recruiter@demo.recruiterai.local / demo123")
    print("\nRun the server with: python manage.py runserver")


if __name__ == '__main__':
    main()
