from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Table, UniqueConstraint
from sqlalchemy.orm import relationship, backref
from sqlalchemy.sql.expression import text
from sqlalchemy.sql.sqltypes import TIMESTAMP

from .database import Base


# Association table for post-category many-to-many
post_categories = Table(
    "post_categories",
    Base.metadata,
    Column("post_id", Integer, ForeignKey("posts.id", ondelete="CASCADE"), primary_key=True),
    Column("category_id", Integer, ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True),
)


class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, nullable=False)
    title = Column(String, nullable=False)
    content = Column(String, nullable=False)
    published = Column(Boolean, server_default='TRUE', nullable=False)
    image_url = Column(String, nullable=True)
    video_url = Column(String, nullable=True)
    document_url = Column(String, nullable=True)
    document_name = Column(String, nullable=True)
    tech_stack = Column(String, nullable=True)
    status = Column(String(50), nullable=True)
    impact = Column(String, nullable=True)
    repo_url = Column(String(500), nullable=True)
    demo_url = Column(String(500), nullable=True)
    featured = Column(Boolean, server_default='FALSE', nullable=False)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    owner_id = Column(Integer, ForeignKey(
        "users.id", ondelete="CASCADE"), nullable=False)

    owner = relationship("User")
    comments = relationship("Comment", back_populates="post", cascade="all, delete-orphan")
    categories = relationship("Category", secondary=post_categories, back_populates="posts")
    media = relationship("PostMedia", back_populates="post", cascade="all, delete-orphan", order_by="PostMedia.position")


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, nullable=False)
    email = Column(String, nullable=False, unique=True)
    password = Column(String, nullable=False)
    phone_number = Column(String, nullable=True)
    display_name = Column(String(100), nullable=True)
    headline = Column(String(200), nullable=True)
    location = Column(String(100), nullable=True)
    timezone = Column(String(50), nullable=True)
    availability = Column(String(50), nullable=True)
    skills = Column(String, nullable=True)
    website_url = Column(String(500), nullable=True)
    github_url = Column(String(500), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    resume_url = Column(String(500), nullable=True)
    contact_email = Column(String(255), nullable=True)
    bio = Column(String, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    # Portfolio images are kept separate from the social avatar so that changing
    # the profile picture on the social platform does not alter the portfolio.
    portfolio_avatar_url = Column(String(500), nullable=True)
    about_photo_url = Column(String(500), nullable=True)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))


class PostMedia(Base):
    __tablename__ = "post_media"

    id = Column(Integer, primary_key=True, nullable=False)
    post_id = Column(Integer, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False)
    media_type = Column(String(20), nullable=False)  # "image", "video", "document"
    url = Column(String, nullable=False)
    name = Column(String, nullable=True)  # original filename for documents
    position = Column(Integer, nullable=False, server_default=text('0'))
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))

    post = relationship("Post", back_populates="media")


class Vote(Base):
    __tablename__ = "votes"
    user_id = Column(Integer, ForeignKey(
        "users.id", ondelete="CASCADE"), primary_key=True)
    post_id = Column(Integer, ForeignKey(
        "posts.id", ondelete="CASCADE"), primary_key=True)


class Comment(Base):
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True, nullable=False)
    content = Column(String, nullable=False)
    post_id = Column(Integer, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    parent_id = Column(Integer, ForeignKey("comments.id", ondelete="CASCADE"), nullable=True)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))

    post = relationship("Post", back_populates="comments")
    user = relationship("User")
    replies = relationship("Comment", backref=backref("parent", remote_side=[id]))


class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, nullable=False)
    name = Column(String(50), unique=True, nullable=False)

    posts = relationship("Post", secondary=post_categories, back_populates="categories")


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)
    message = Column(String, nullable=False)
    reference_id = Column(Integer, nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))

    user = relationship("User")


class Book(Base):
    __tablename__ = "books"
    id = Column(Integer, primary_key=True, nullable=False)
    title = Column(String, nullable=False)
    author = Column(String, nullable=False)
    description = Column(String, nullable=True)
    isbn = Column(String(20), unique=True, nullable=False)
    price_cents = Column(Integer, nullable=False)
    rating = Column(String(10), nullable=True)
    sector = Column(String(50), nullable=False)
    cover_url = Column(String(500), nullable=True)
    delivery_type = Column(String(20), nullable=False, server_default=text("'digital'"))  # digital, physical, both
    file_url = Column(String(500), nullable=True)  # URL to downloadable file (PDF) for digital books
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))


class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, nullable=False)
    slug = Column(String(120), unique=True, nullable=False)
    title = Column(String, nullable=False)
    brand = Column(String(120), nullable=False)
    category = Column(String(50), nullable=False)
    description = Column(String, nullable=True)
    price_cents = Column(Integer, nullable=False)
    rating = Column(String(10), nullable=True)
    image_url = Column(String(500), nullable=True)
    featured = Column(Boolean, nullable=False, server_default=text('FALSE'))
    stock_status = Column(String(20), nullable=False, server_default=text("'in_stock'"))
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    media = relationship("ProductMedia", back_populates="product", cascade="all, delete-orphan", order_by="ProductMedia.position")


class ProductMedia(Base):
    __tablename__ = "product_media"
    id = Column(Integer, primary_key=True, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    media_type = Column(String(20), nullable=False, server_default=text("'image'"))  # image, video
    url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    alt_text = Column(String(255), nullable=True)
    position = Column(Integer, nullable=False, server_default=text("0"))
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    product = relationship("Product", back_populates="media")


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (UniqueConstraint("user_id", "book_id", name="uq_cart_user_book"),)
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False, server_default=text('1'))
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    user = relationship("User")
    book = relationship("Book")


class ProductCartItem(Base):
    __tablename__ = "product_cart_items"
    __table_args__ = (UniqueConstraint("user_id", "product_id", name="uq_product_cart_user_product"),)
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False, server_default=text('1'))
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    user = relationship("User")
    product = relationship("Product")


class ProductOrder(Base):
    __tablename__ = "product_orders"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    stripe_payment_intent_id = Column(String, nullable=True)
    status = Column(String(20), nullable=False, server_default=text("'pending'"))
    total_cents = Column(Integer, nullable=False)
    shipping_fee_cents = Column(Integer, nullable=True, server_default=text("0"))
    shipping_status = Column(String(20), nullable=True)
    tracking_number = Column(String(100), nullable=True)
    shipping_carrier = Column(String(50), nullable=True)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    user = relationship("User")
    items = relationship("ProductOrderItem", back_populates="order", cascade="all, delete-orphan")
    shipping_address = relationship("ProductShippingAddress", uselist=False, back_populates="order", cascade="all, delete-orphan")


class ProductOrderItem(Base):
    __tablename__ = "product_order_items"
    id = Column(Integer, primary_key=True, nullable=False)
    order_id = Column(Integer, ForeignKey("product_orders.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False)
    price_cents = Column(Integer, nullable=False)
    order = relationship("ProductOrder", back_populates="items")
    product = relationship("Product")


class ProductShippingAddress(Base):
    __tablename__ = "product_shipping_addresses"
    id = Column(Integer, primary_key=True, nullable=False)
    order_id = Column(Integer, ForeignKey("product_orders.id", ondelete="CASCADE"), nullable=False, unique=True)
    full_name = Column(String(200), nullable=False)
    line1 = Column(String(300), nullable=False)
    line2 = Column(String(300), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    postal_code = Column(String(20), nullable=False)
    country = Column(String(100), nullable=False, server_default=text("'US'"))
    order = relationship("ProductOrder", back_populates="shipping_address")


class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    stripe_payment_intent_id = Column(String, nullable=True)
    status = Column(String(20), nullable=False, server_default=text("'pending'"))
    total_cents = Column(Integer, nullable=False)
    shipping_fee_cents = Column(Integer, nullable=True, server_default=text("0"))
    shipping_status = Column(String(20), nullable=True)  # null for digital-only; processing, shipped, delivered
    tracking_number = Column(String(100), nullable=True)
    shipping_carrier = Column(String(50), nullable=True)  # USPS, UPS, FedEx, etc.
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    user = relationship("User")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    shipping_address = relationship("ShippingAddress", uselist=False, back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True, nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False)
    price_cents = Column(Integer, nullable=False)
    order = relationship("Order", back_populates="items")
    book = relationship("Book")


class ShippingAddress(Base):
    __tablename__ = "shipping_addresses"
    id = Column(Integer, primary_key=True, nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, unique=True)
    full_name = Column(String(200), nullable=False)
    line1 = Column(String(300), nullable=False)
    line2 = Column(String(300), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    postal_code = Column(String(20), nullable=False)
    country = Column(String(100), nullable=False, server_default=text("'US'"))
    order = relationship("Order", back_populates="shipping_address")


class BookReview(Base):
    __tablename__ = "book_reviews"
    __table_args__ = (UniqueConstraint("user_id", "book_id", name="uq_review_user_book"),)
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5
    comment = Column(String, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    user = relationship("User")
    book = relationship("Book")


class PlatformSuggestion(Base):
    __tablename__ = "platform_suggestions"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(20), nullable=False)  # liked, needed, improve
    message = Column(String, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))
    user = relationship("User")


class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message = Column(String, nullable=False)
    rating = Column(Integer, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True),
                        nullable=False, server_default=text('now()'))

    user = relationship("User")
