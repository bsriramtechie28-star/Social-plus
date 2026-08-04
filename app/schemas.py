from pydantic import BaseModel, EmailStr, validator
from datetime import datetime
from typing import Optional, List
from pydantic.types import conint
import bleach


# --- Post schemas ---

class PostBase(BaseModel):
    title: str
    content: str
    published: bool = True
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    document_url: Optional[str] = None
    document_name: Optional[str] = None
    tech_stack: Optional[str] = None
    status: Optional[str] = None
    impact: Optional[str] = None
    repo_url: Optional[str] = None
    demo_url: Optional[str] = None
    featured: bool = False

    @validator('title')
    def sanitize_title(cls, v):
        return bleach.clean(v, tags=[], strip=True)

    @validator('content')
    def sanitize_content(cls, v):
        allowed_tags = ['b', 'i', 'u', 'p', 'br', 'a', 'ul', 'ol', 'li']
        return bleach.clean(v, tags=allowed_tags, strip=True)


class PostCreate(PostBase):
    category_ids: Optional[List[int]] = []


class PostMediaDelete(BaseModel):
    media_field: str

    @validator('media_field')
    def validate_media_field(cls, v):
        allowed = {'image_url', 'video_url', 'document_url'}
        if v not in allowed:
            raise ValueError(f'media_field must be one of {allowed}')
        return v


class UserOut(BaseModel):
    id: int
    email: EmailStr
    display_name: Optional[str] = None
    phone_number: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    timezone: Optional[str] = None
    availability: Optional[str] = None
    skills: Optional[str] = None
    website_url: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    resume_url: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    portfolio_avatar_url: Optional[str] = None
    about_photo_url: Optional[str] = None
    created_at: datetime

    class Config:
        orm_mode = True


class PostMediaOut(BaseModel):
    id: int
    media_type: str
    url: str
    name: Optional[str] = None
    position: int = 0
    created_at: datetime

    class Config:
        orm_mode = True


class MediaReorder(BaseModel):
    media_ids: List[int]


class Post(PostBase):
    id: int
    created_at: datetime
    owner_id: int
    owner: UserOut
    media: List[PostMediaOut] = []

    class Config:
        orm_mode = True


class PostOut(BaseModel):
    Post: Post
    votes: int

    class Config:
        orm_mode = True


# --- User schemas ---

class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    portfolio_avatar_url: Optional[str] = None
    about_photo_url: Optional[str] = None
    phone_number: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    timezone: Optional[str] = None
    availability: Optional[str] = None
    skills: Optional[str] = None
    website_url: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    resume_url: Optional[str] = None
    contact_email: Optional[EmailStr] = None


# --- Auth schemas ---

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str


class TokenData(BaseModel):
    id: Optional[str] = None


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class PasswordVerify(BaseModel):
    password: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str


# --- Vote schemas ---

class Vote(BaseModel):
    post_id: int
    dir: conint(le=1)


# --- Comment schemas ---

class CommentCreate(BaseModel):
    content: str
    parent_id: Optional[int] = None

    @validator('content')
    def sanitize_content(cls, v):
        return bleach.clean(v, tags=[], strip=True)


class CommentOut(BaseModel):
    id: int
    content: str
    post_id: int
    user_id: int
    parent_id: Optional[int] = None
    created_at: datetime
    user: UserOut

    class Config:
        orm_mode = True


class CommentWithReplies(CommentOut):
    replies: List['CommentWithReplies'] = []

    class Config:
        orm_mode = True


CommentWithReplies.update_forward_refs()


# --- Category schemas ---

class CategoryCreate(BaseModel):
    name: str


class CategoryOut(BaseModel):
    id: int
    name: str

    class Config:
        orm_mode = True


# --- Notification schemas ---

class NotificationOut(BaseModel):
    id: int
    type: str
    message: str
    reference_id: Optional[int] = None
    is_read: bool
    created_at: datetime

    class Config:
        orm_mode = True


# --- Feedback schemas ---

class FeedbackCreate(BaseModel):
    message: str
    rating: Optional[int] = None

    @validator('message')
    def sanitize_message(cls, v):
        return bleach.clean(v, tags=[], strip=True)

    @validator('rating')
    def validate_rating(cls, v):
        if v is not None and (v < 1 or v > 5):
            raise ValueError('Rating must be between 1 and 5')
        return v


class FeedbackOut(BaseModel):
    id: int
    message: str
    rating: Optional[int] = None
    created_at: datetime
    user: UserOut

    class Config:
        orm_mode = True


# --- Pagination schema ---

class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    pages: int
    has_next: bool
    has_prev: bool


# --- Book schemas ---

class BookOut(BaseModel):
    id: int
    title: str
    author: str
    description: Optional[str] = None
    isbn: str
    price_cents: int
    rating: Optional[str] = None
    sector: str
    cover_url: Optional[str] = None
    delivery_type: str = "digital"
    file_url: Optional[str] = None

    class Config:
        orm_mode = True


class ProductMediaOut(BaseModel):
    id: int
    media_type: str
    url: str
    thumbnail_url: Optional[str] = None
    alt_text: Optional[str] = None
    position: int

    class Config:
        orm_mode = True


class ProductOut(BaseModel):
    id: int
    slug: str
    title: str
    brand: str
    category: str
    description: Optional[str] = None
    price_cents: int
    rating: Optional[str] = None
    image_url: Optional[str] = None
    media: List[ProductMediaOut] = []
    featured: bool = False
    stock_status: str = "in_stock"

    class Config:
        orm_mode = True


# --- Cart schemas ---

class CartItemCreate(BaseModel):
    book_id: int
    quantity: int = 1


class CartItemUpdate(BaseModel):
    quantity: int


class CartItemOut(BaseModel):
    id: int
    book_id: int
    quantity: int
    book: BookOut

    class Config:
        orm_mode = True


class ProductCartItemCreate(BaseModel):
    product_id: int
    quantity: int = 1


class ProductCartItemUpdate(BaseModel):
    quantity: int


class ProductCartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    product: ProductOut

    class Config:
        orm_mode = True


# --- Order schemas ---

class ProductOrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    price_cents: int
    product: ProductOut

    class Config:
        orm_mode = True


class ProductShippingAddressOut(BaseModel):
    id: int
    full_name: str
    line1: str
    line2: Optional[str] = None
    city: str
    state: str
    postal_code: str
    country: str

    class Config:
        orm_mode = True


class ProductOrderOut(BaseModel):
    id: int
    status: str
    total_cents: int
    shipping_fee_cents: Optional[int] = 0
    shipping_status: Optional[str] = None
    tracking_number: Optional[str] = None
    shipping_carrier: Optional[str] = None
    created_at: datetime
    items: List[ProductOrderItemOut] = []
    shipping_address: Optional[ProductShippingAddressOut] = None

    class Config:
        orm_mode = True

class OrderItemOut(BaseModel):
    id: int
    book_id: int
    quantity: int
    price_cents: int
    book: BookOut

    class Config:
        orm_mode = True


class ShippingAddressCreate(BaseModel):
    full_name: str
    line1: str
    line2: Optional[str] = None
    city: str
    state: str
    postal_code: str
    country: str = "US"


class ShippingAddressOut(BaseModel):
    id: int
    full_name: str
    line1: str
    line2: Optional[str] = None
    city: str
    state: str
    postal_code: str
    country: str

    class Config:
        orm_mode = True


class OrderOut(BaseModel):
    id: int
    status: str
    total_cents: int
    shipping_fee_cents: Optional[int] = 0
    shipping_status: Optional[str] = None
    tracking_number: Optional[str] = None
    shipping_carrier: Optional[str] = None
    created_at: datetime
    items: List[OrderItemOut] = []
    shipping_address: Optional[ShippingAddressOut] = None

    class Config:
        orm_mode = True


class CheckoutRequest(BaseModel):
    shipping_address: Optional[ShippingAddressCreate] = None


# --- Book Review schemas ---

class BookReviewCreate(BaseModel):
    rating: int
    comment: Optional[str] = None

class BookReviewOut(BaseModel):
    id: int
    user_id: int
    book_id: int
    rating: int
    comment: Optional[str] = None
    created_at: datetime
    username: str

    class Config:
        orm_mode = True

class BookStats(BaseModel):
    book_id: int
    purchase_count: int
    avg_rating: Optional[float] = None
    review_count: int
    reviews: List[BookReviewOut] = []

    class Config:
        orm_mode = True

class PlatformSuggestionCreate(BaseModel):
    category: str  # "liked", "needed", "improve"
    message: str

class PlatformSuggestionOut(BaseModel):
    id: int
    user_id: int
    category: str
    message: str
    created_at: datetime
    username: str

    class Config:
        orm_mode = True


class CheckoutResponse(BaseModel):
    client_secret: str
    order_id: int


class ShippingUpdateRequest(BaseModel):
    shipping_status: Optional[str] = None
    tracking_number: Optional[str] = None
    shipping_carrier: Optional[str] = None
