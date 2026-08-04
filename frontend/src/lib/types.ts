export interface User {
  id: number;
  email: string;
  display_name: string | null;
  phone_number: string | null;
  headline: string | null;
  location: string | null;
  timezone: string | null;
  availability: string | null;
  skills: string | null;
  website_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  resume_url: string | null;
  contact_email: string | null;
  bio: string | null;
  avatar_url: string | null;
  portfolio_avatar_url: string | null;
  about_photo_url: string | null;
  created_at: string;
}

export interface PostMediaItem {
  id: number;
  media_type: "image" | "video" | "document";
  url: string;
  name: string | null;
  position: number;
  created_at: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  published: boolean;
  image_url: string | null;
  video_url: string | null;
  document_url: string | null;
  document_name: string | null;
  tech_stack: string | null;
  status: string | null;
  impact: string | null;
  repo_url: string | null;
  demo_url: string | null;
  featured: boolean;
  created_at: string;
  owner_id: number;
  owner: User;
  media: PostMediaItem[];
}

export interface PostOut {
  Post: Post;
  votes: number;
}

export interface Comment {
  id: number;
  content: string;
  post_id: number;
  user_id: number;
  parent_id: number | null;
  created_at: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
}

export interface Notification {
  id: number;
  type: string;
  message: string;
  reference_id: number | null;
  is_read: boolean;
  created_at: string;
}

export interface Feedback {
  id: number;
  message: string;
  rating: number | null;
  created_at: string;
  user: User;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  description: string | null;
  isbn: string;
  price_cents: number;
  rating: string | null;
  sector: string;
  cover_url: string | null;
  delivery_type: "digital" | "physical" | "both";
  file_url: string | null;
}

export interface Product {
  id: number;
  slug: string;
  title: string;
  brand: string;
  category: string;
  description: string | null;
  price_cents: number;
  rating: string | null;
  image_url: string | null;
  media: ProductMedia[];
  featured: boolean;
  stock_status: string;
}

export interface ProductMedia {
  id: number;
  media_type: "image" | "video";
  url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  position: number;
}

export interface BookReview {
  id: number;
  user_id: number;
  book_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  username: string;
}

export interface BookStats {
  book_id: number;
  purchase_count: number;
  avg_rating: number | null;
  review_count: number;
  reviews: BookReview[];
}

export interface CartItem {
  id: number;
  book_id: number;
  quantity: number;
  book: Book;
}

export interface ProductCartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: Product;
}

export interface ProductOrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price_cents: number;
  product: Product;
}

export interface ProductShippingAddress {
  id: number;
  full_name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface ProductOrder {
  id: number;
  status: string;
  total_cents: number;
  shipping_fee_cents: number;
  shipping_status: string | null;
  tracking_number: string | null;
  shipping_carrier: string | null;
  created_at: string;
  items: ProductOrderItem[];
  shipping_address: ProductShippingAddress | null;
}

export interface OrderItem {
  id: number;
  book_id: number;
  quantity: number;
  price_cents: number;
  book: Book;
}

export interface ShippingAddress {
  id: number;
  full_name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface Order {
  id: number;
  status: string;
  total_cents: number;
  shipping_fee_cents: number;
  shipping_status: string | null;
  tracking_number: string | null;
  shipping_carrier: string | null;
  created_at: string;
  items: OrderItem[];
  shipping_address: ShippingAddress | null;
}
