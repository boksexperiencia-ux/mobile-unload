# AI Avatar Integration Requirements

**Document Version:** 1.0
**Last Updated:** 2025-11-06
**Status:** Planning Phase

## Overview

This document outlines the requirements and implementation plan for integrating AI-powered avatar generation into the NestQuest mobile application. The AI avatar system allows users to create unique, personalized avatars using text prompts and customization options.

## System Components

### Frontend (Mobile App)
- ✅ **AvatarPromptBuilder** - UI for creating prompts (`src/components/profile/AvatarPromptBuilder.tsx`)
- ✅ **AvatarAccessoryManager** - Accessory unlock/equipment system (`src/components/profile/AvatarAccessoryManager.tsx`)
- ✅ **Avatar Types** - TypeScript definitions (`src/types/avatar.ts`)
- ✅ **aiAvatarService** - Service layer placeholder (`src/services/aiAvatarService.ts`)

### Backend (To Be Implemented)
- ⏳ **AI Generation API** - Handles generation requests
- ⏳ **Image Storage** - Stores generated avatars
- ⏳ **Queue System** - Manages generation queue
- ⏳ **Cost Tracking** - Monitors API usage and costs
- ⏳ **Rate Limiting** - Prevents abuse

## AI Provider Options

### Option 1: OpenAI DALL-E 3 (Recommended)
**Pros:**
- Highest quality outputs
- Excellent prompt understanding
- Reliable API with good uptime
- Strong safety filters built-in
- 1024×1024, 1024×1792, or 1792×1024 resolutions

**Cons:**
- Higher cost (~$0.04 per image for standard quality)
- No fine-tuning available
- Limited control over style

**API Endpoint:** `https://api.openai.com/v1/images/generations`

```typescript
// Example request
const response = await fetch('https://api.openai.com/v1/images/generations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${OPENAI_API_KEY}`,
  },
  body: JSON.stringify({
    model: 'dall-e-3',
    prompt: params.basePrompt,
    n: 1,
    size: '1024x1024',
    quality: 'standard', // or 'hd'
    style: 'vivid', // or 'natural'
  }),
});
```

### Option 2: Stable Diffusion API
**Pros:**
- More cost-effective
- Fine-tunable models
- More control over generation parameters
- Can self-host for privacy

**Cons:**
- Quality varies by model
- Requires more technical setup
- May need content moderation

**Providers:**
- Stability AI API
- Replicate.com
- Hugging Face Inference API
- Self-hosted with RunPod/Vast.ai

### Option 3: Midjourney API
**Pros:**
- Exceptional artistic quality
- Great for stylized avatars
- Consistent results

**Cons:**
- No official API (requires workarounds)
- Higher cost
- Limited programmatic control

## Implementation Architecture

### Data Flow

```
┌─────────────────┐
│  Mobile App     │
│  (React Native) │
└────────┬────────┘
         │
         │ 1. Send generation request
         ↓
┌─────────────────┐
│  Backend API    │ ←── Rate limiting
│  (Node.js/     │ ←── Auth check
│   Express)      │ ←── Cost check
└────────┬────────┘
         │
         │ 2. Queue job
         ↓
┌─────────────────┐
│  Queue System   │
│  (Bull/Redis)   │
└────────┬────────┘
         │
         │ 3. Process job
         ↓
┌─────────────────┐
│  AI Provider    │
│  (DALL-E/SD)    │
└────────┬────────┘
         │
         │ 4. Return image
         ↓
┌─────────────────┐
│  Image Storage  │
│  (S3/Cloudinary)│
└────────┬────────┘
         │
         │ 5. Notify user
         ↓
┌─────────────────┐
│  Mobile App     │
│  (Push/Polling) │
└─────────────────┘
```

### Backend API Endpoints

#### 1. POST /api/avatar/generate
**Description:** Initiate avatar generation

**Request:**
```json
{
  "userId": "user_123",
  "params": {
    "basePrompt": "A friendly superhero with blue cape",
    "style": "cartoon",
    "colorScheme": ["blue", "red"],
    "mood": "happy",
    "width": 512,
    "height": 512,
    "steps": 30,
    "guidanceScale": 7.5
  }
}
```

**Response:**
```json
{
  "generationId": "gen_abc123",
  "status": "queued",
  "estimatedTime": 45,
  "cost": {
    "tickets": 50
  }
}
```

#### 2. GET /api/avatar/status/:generationId
**Description:** Check generation status

**Response:**
```json
{
  "generationId": "gen_abc123",
  "status": "completed",
  "progress": 100,
  "result": {
    "imageUrl": "https://cdn.nestquest.app/avatars/user_123_abc123.png",
    "thumbnailUrl": "https://cdn.nestquest.app/avatars/user_123_abc123_thumb.png",
    "createdAt": "2025-11-06T10:30:00Z"
  }
}
```

#### 3. GET /api/avatar/history/:userId
**Description:** Get user's generation history

**Response:**
```json
{
  "generations": [
    {
      "id": "gen_abc123",
      "imageUrl": "...",
      "thumbnailUrl": "...",
      "createdAt": "...",
      "isActive": true
    }
  ],
  "total": 15,
  "remaining": 10
}
```

#### 4. DELETE /api/avatar/:generationId
**Description:** Delete generated avatar

**Response:**
```json
{
  "success": true,
  "message": "Avatar deleted successfully"
}
```

#### 5. GET /api/avatar/templates
**Description:** Get prompt templates

**Response:**
```json
{
  "templates": [
    {
      "id": "superhero",
      "name": "Superhero",
      "category": "fantasy",
      "promptTemplate": "...",
      "variables": [...]
    }
  ]
}
```

## Security & Privacy

### Authentication
- All endpoints require valid JWT token
- User can only access their own generations
- Admin users can view all generations for moderation

### Content Moderation
1. **Pre-generation:**
   - Check prompt against prohibited terms
   - Validate prompt length and structure
   - Apply content filters based on user age

2. **Post-generation:**
   - Run generated images through moderation API
   - Flag inappropriate content for manual review
   - Auto-reject if confidence threshold exceeded

3. **User Reporting:**
   - Allow users to report inappropriate avatars
   - Queue flagged content for admin review

### Data Privacy
- Store generation prompts encrypted
- Limit generation history retention (e.g., 90 days)
- Allow users to delete their generation history
- Comply with GDPR/CCPA data deletion requests

### Rate Limiting
```typescript
// Example rate limits
const RATE_LIMITS = {
  FREE_USER: {
    generations_per_day: 3,
    generations_per_week: 10,
    generations_per_month: 30,
  },
  PREMIUM_USER: {
    generations_per_day: 20,
    generations_per_week: 100,
    generations_per_month: 300,
  },
  COOLDOWN_SECONDS: 120, // 2 minutes between generations
};
```

## Cost Management

### Pricing Estimates (Using DALL-E 3)
- Standard quality: $0.040 per image
- HD quality: $0.080 per image
- Estimated monthly cost for 1,000 active users: $120 - $240

### Cost Optimization Strategies
1. **Caching:** Save and reuse similar prompts
2. **Tiered Quality:** Offer preview mode with lower quality/cost
3. **User Limits:** Cap free tier generations
4. **Batch Processing:** Group similar requests
5. **CDN:** Use CDN for image delivery to reduce bandwidth costs

### Ticket Economy
- Free users: 50 tickets per generation
- Premium users: 25 tickets per generation (50% discount)
- Earn tickets through:
  - Daily missions
  - Achievements
  - Family contributions
  - In-app purchases

## Image Storage

### Recommended: AWS S3 + CloudFront CDN
```typescript
// Storage structure
/avatars/
  /users/
    /{userId}/
      /generated/
        /{generationId}_original.png   (1024x1024)
        /{generationId}_thumb.png      (150x150)
        /{generationId}_meta.json      (metadata)
```

### Metadata File
```json
{
  "generationId": "gen_abc123",
  "userId": "user_123",
  "prompt": "A friendly superhero with blue cape",
  "params": {
    "style": "cartoon",
    "colorScheme": ["blue", "red"]
  },
  "createdAt": "2025-11-06T10:30:00Z",
  "model": "dall-e-3",
  "generationTime": 12.5,
  "cost": 0.04,
  "moderationScore": 0.95
}
```

## Queue System

### Using Bull + Redis
```typescript
import Queue from 'bull';

const avatarQueue = new Queue('avatar-generation', {
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
});

// Add job
await avatarQueue.add('generate', {
  userId: 'user_123',
  params: generationParams,
}, {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 5000,
  },
  timeout: 120000, // 2 minutes
});

// Process job
avatarQueue.process('generate', async (job) => {
  const { userId, params } = job.data;

  // Update progress
  job.progress(10);

  // Call AI API
  const result = await generateWithAI(params);

  job.progress(80);

  // Upload to storage
  const urls = await uploadToStorage(result);

  job.progress(100);

  return urls;
});
```

## Testing Strategy

### Unit Tests
- ✅ Parameter validation
- ✅ Prompt template rendering
- ✅ Cost calculation
- ✅ Rate limit checking

### Integration Tests
- ⏳ Full generation flow
- ⏳ Queue processing
- ⏳ Image upload
- ⏳ Notification delivery

### End-to-End Tests
- ⏳ User creates avatar from app
- ⏳ Status updates correctly
- ⏳ Avatar appears in history
- ⏳ Avatar can be set as active

### Load Tests
- ⏳ Handle 100 concurrent requests
- ⏳ Queue doesn't overflow
- ⏳ Graceful degradation under load

## Monitoring & Analytics

### Metrics to Track
```typescript
// Generation metrics
metrics.increment('avatar.generation.requested');
metrics.increment('avatar.generation.completed');
metrics.increment('avatar.generation.failed');
metrics.histogram('avatar.generation.duration', duration);

// Cost metrics
metrics.gauge('avatar.generation.cost.daily', totalCost);
metrics.increment('avatar.generation.tickets_spent', ticketCost);

// User engagement
metrics.increment('avatar.template.used', { template: templateId });
metrics.increment('avatar.style.selected', { style: styleName });
```

### Alerts
- Generation failure rate > 5%
- Average generation time > 60s
- Daily cost exceeds budget
- Queue size > 1000 jobs

## Implementation Checklist

### Phase 1: Backend Setup (Week 1-2)
- [ ] Set up OpenAI API account
- [ ] Create backend API endpoints
- [ ] Implement authentication
- [ ] Set up Redis + Bull queue
- [ ] Configure S3 bucket + CloudFront
- [ ] Implement rate limiting
- [ ] Add content moderation

### Phase 2: Mobile Integration (Week 3)
- [ ] Connect AvatarPromptBuilder to API
- [ ] Implement generation status polling
- [ ] Add loading states and error handling
- [ ] Implement avatar history
- [ ] Add delete functionality
- [ ] Test end-to-end flow

### Phase 3: Enhancement (Week 4)
- [ ] Add prompt templates to backend
- [ ] Implement caching for common prompts
- [ ] Add generation history UI
- [ ] Implement avatar preview mode
- [ ] Add cost estimation display
- [ ] Polish UX with animations

### Phase 4: Testing & Launch (Week 5-6)
- [ ] Load testing
- [ ] Security audit
- [ ] Beta testing with select users
- [ ] Monitor costs and performance
- [ ] Gather user feedback
- [ ] Full rollout

## Budget Considerations

### Initial Setup Costs
- OpenAI API credits: $100
- AWS S3/CloudFront: $20/month
- Redis hosting: $15/month
- Additional compute: $50/month

**Total Monthly Estimate:** $85 + API usage

### Scaling Costs (1,000 active users)
- AI generation: $120-240/month
- Storage (1TB): $23/month
- CDN bandwidth: $20/month
- Redis: $15/month
- Compute: $100/month

**Total at Scale:** $278-358/month

## Future Enhancements

1. **Avatar Evolution:** Avatars change appearance as users level up
2. **Style Transfer:** Apply avatar style to other images
3. **Animation:** Generate animated avatars
4. **3D Avatars:** Create 3D models from 2D avatars
5. **Family Themes:** Coordinate avatar styles across family
6. **Seasonal Updates:** Auto-apply seasonal accessories
7. **AI Suggestions:** Suggest prompts based on user preferences

## Resources

- **OpenAI DALL-E Docs:** https://platform.openai.com/docs/guides/images
- **Stable Diffusion API:** https://replicate.com/stability-ai/stable-diffusion
- **Bull Queue:** https://github.com/OptimalBits/bull
- **AWS S3 + CloudFront:** https://aws.amazon.com/cloudfront/

## Support

For questions about AI avatar integration:
- **Technical Lead:** [Contact Info]
- **Product Owner:** [Contact Info]
- **AI Integration Slack:** #ai-avatar-integration

---

**Document Status:** This is a living document and will be updated as implementation progresses.
