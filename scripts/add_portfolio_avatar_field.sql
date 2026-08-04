-- Give the portfolio its own avatar, separate from the social platform avatar.
ALTER TABLE users ADD COLUMN IF NOT EXISTS portfolio_avatar_url VARCHAR(500);

-- Seed the portfolio avatar from the current social avatar so existing
-- portfolios keep the picture they are showing today. From then on the two
-- fields are independent: uploading on one platform no longer affects the other.
UPDATE users
SET portfolio_avatar_url = avatar_url
WHERE portfolio_avatar_url IS NULL
  AND avatar_url IS NOT NULL;
