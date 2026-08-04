import bcrypt

def hash(password: str) -> str:
    # 1. bcrypt requires bytes, so we encode the string
    pwd_bytes = password.encode('utf-8')
    
    # 2. Generate a random salt and hash the password
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(password=pwd_bytes, salt=salt)
    
    # 3. Decode the bytes back to a string so SQLAlchemy can save it to PostgreSQL
    return hashed_password.decode('utf-8')


def verify(plain_password: str, hashed_password: str) -> bool:
    # 1. Convert both the plain text and the database hash back to bytes
    password_bytes = plain_password.encode('utf-8')
    hashed_password_bytes = hashed_password.encode('utf-8')
    
    # 2. Let bcrypt securely compare them
    return bcrypt.checkpw(password=password_bytes, hashed_password=hashed_password_bytes)