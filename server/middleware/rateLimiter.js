// Token bucket rate limiting
const max_tokens = 30;
const refill_rate = 60000;

class bucket {
  constructor(max_tokens){
    this.tokens = max_tokens;
  }
  hasTokens() {
    return this.tokens > 0;
  }
  consumeToken() {
    if (this.hasTokens()) {
      this.tokens -= 1;
    }
  }
  releaseTokens() {
    if (this.tokens < max_tokens) {
      this.tokens += 1;
    }
  }
};

const buckets = {};

const rateLimiter = async (req, res, next) => {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ rateLimitMsg: "unauthorized" });
  if (!buckets[userId]) {
    buckets[userId] = new bucket(max_tokens);
  }

  const cur_user_bucket = buckets[userId];
  if (!cur_user_bucket.hasTokens()) {
    console.log("Too many requests by ", userId);
    return res.status(429).json({
      rateLimitMsg: "Too many requests ! Please try again later",
    });
  }
  cur_user_bucket.consumeToken();
  console.log("consumed 1 token", userId);
  next();
};

setInterval(() => {
    for(const userId in buckets){
        buckets[userId].releaseTokens();
    }
}, refill_rate);

module.exports = { rateLimiter };
