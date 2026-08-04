from pydantic import BaseSettings


class Settings(BaseSettings):
    database_hostname: str
    database_port: str
    database_password: str
    database_name: str
    database_username: str
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    cors_origins: str = "http://localhost:3000"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    meili_url: str = "http://localhost:7700"
    meili_master_key: str = "meili-dev-master-key"
    upload_dir: str = "uploads"
    max_upload_size_mb: int = 50
    environment: str = "development"
    log_level: str = "INFO"

    class Config:
        env_file = ".env"


settings = Settings()
