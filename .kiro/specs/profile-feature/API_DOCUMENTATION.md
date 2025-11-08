# Profile Feature API Documentation

## Overview

This document describes the REST API endpoints used by the Profile Feature. All endpoints require authentication via JWT token in the Authorization header.

**Base URL**: `https://api.nestquest.app/v1`

**Authentication**: Bearer token in Authorization header

```
Authorization: Bearer <jwt_token>
```

## Table of Contents

1. [Profile Endpoints](#profile-endpoints)
2. [Avatar Endpoints](#avatar-endpoints)
3. [Achievement Endpoints](#achievement-endpoints)
4. [Permission Endpoints](#permission-endpoints)
5. [Statistics Endpoints](#statistics-endpoints)
6. [Sync Endpoints](#sync-endpoints)
7. [Error Responses](#error-responses)
8. [Rate Limiting](#rate-limiting)

---

## Profile Endpoints

### Get Current User Profile

Retrieves the authenticated user's profile information.

**Endpoint**: `GET /profile`

**Headers**:
```
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
{
  "id": "user_123",
  "email": "sarah@example.com",
  "name": "Sarah Johnson",
  "username": "sarahj",
  "avatar": "https://cdn.nestquest.app/avatars/user_123.jpg",
  "avatarType": "upload",
  "bio": "Busy mom of two, love organizing family activities!",
  "favoriteColor": "#8B5CF6",
  "role": "parent",
  "familyId": "family_456",
  "level": 5,
  "xp": 1250,
  "tickets": 450,
  "preferences": {
    "mode": "play",
    "theme": "light",
    "language": "en",
    "notifications": {
      "enabled": true,
      "push": true,
      "sound": true,
      "vibration": true,
      "categories": {
        "tasks": true,
        "calendar": true,
        "budget": true,
        "health": true,
        "chat": true,
        "achievements": true,
        "family": true
      },
      "quietHours": {
        "enabled": true,
        "start": "22:00",
        "end": "07:00"
      }
    },
    "accessibility": {
      "reduceMotion": false,
      "highContrast": false,
      "largeText": false
    }
  },
  "privacySettings": {
    "profileVisibility": "family",
    "showActivityFeed": true,
    "showAchievements": true,
    "showStats": true,
    "allowFamilyChat": true,
    "allowDirectMessages": true
  },
  "profileCompletionPercentage": 100,
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-11-07T14:22:00Z",
  "lastLoginAt": "2025-11-07T09:15:00Z"
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid or missing token
- `404 Not Found`: User not found

---

### Update Profile

Updates the authenticated user's profile information.

**Endpoint**: `PATCH /profile`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "Sarah Johnson",
  "username": "sarahj",
  "bio": "Updated bio text",
  "favoriteColor": "#8B5CF6",
  "preferences": {
    "mode": "pro",
    "theme": "dark",
    "language": "en"
  }
}
```

**Response**: `200 OK`
```json
{
  "id": "user_123",
  "name": "Sarah Johnson",
  "username": "sarahj",
  "bio": "Updated bio text",
  "favoriteColor": "#8B5CF6",
  "preferences": {
    "mode": "pro",
    "theme": "dark",
    "language": "en"
  },
  "updatedAt": "2025-11-07T14:25:00Z"
}
```

**Validation Rules**:
- `name`: 2-50 characters, letters and spaces only
- `username`: 3-20 characters, alphanumeric and underscore, must be unique
- `bio`: 0-200 characters
- `favoriteColor`: Valid hex color code

**Error Responses**:
- `400 Bad Request`: Validation error
- `401 Unauthorized`: Invalid or missing token
- `409 Conflict`: Username already taken

---

### Get Profile Completion

Retrieves the profile completion status for the authenticated user.

**Endpoint**: `GET /profile/completion`

**Headers**:
```
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
{
  "percentage": 100,
  "sections": {
    "avatar": {
      "completed": true,
      "xpReward": 50,
      "completedAt": "2025-01-15T11:00:00Z"
    },
    "bio": {
      "completed": true,
      "xpReward": 30,
      "completedAt": "2025-01-15T11:15:00Z"
    },
    "preferences": {
      "completed": true,
      "xpReward": 20,
      "completedAt": "2025-01-15T11:20:00Z"
    },
    "firstMission": {
      "completed": true,
      "xpReward": 100,
      "completedAt": "2025-01-16T09:30:00Z"
    }
  },
  "totalXpEarned": 200,
  "nextAction": {
    "section": null,
    "description": "Profile complete!",
    "xpReward": 0
  }
}
```

---

### Get Family Member Profile

Retrieves another family member's profile (respects privacy settings).

**Endpoint**: `GET /profile/:userId`

**Headers**:
```
Authorization: Bearer <token>
```

**Path Parameters**:
- `userId`: The ID of the family member

**Response**: `200 OK`
```json
{
  "id": "user_789",
  "name": "Emma Rodriguez",
  "avatar": "https://cdn.nestquest.app/avatars/user_789.jpg",
  "bio": "I love reading and playing soccer! ⚽📚",
  "role": "child",
  "level": 6,
  "xp": 1800,
  "stats": {
    "missionsCompleted": 25,
    "achievementsUnlocked": 7,
    "currentStreak": 8
  },
  "achievements": [
    {
      "id": "achievement_1",
      "name": "Profile Master",
      "icon": "https://cdn.nestquest.app/achievements/profile-master.png",
      "unlockedAt": "2025-01-20T10:00:00Z"
    }
  ],
  "privacySettings": {
    "profileVisibility": "family",
    "showActivityFeed": true,
    "showAchievements": true,
    "showStats": true
  }
}
```

**Note**: Fields are filtered based on privacy settings. If `showStats` is false, stats will be null.

**Error Responses**:
- `401 Unauthorized`: Invalid or missing token
- `403 Forbidden`: Not in same family
- `404 Not Found`: User not found

---

## Avatar Endpoints

### Upload Avatar

Uploads a new avatar image for the authenticated user.

**Endpoint**: `POST /avatars`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body** (multipart/form-data):
```
file: <image_file>
type: "upload"
```

**Response**: `201 Created`
```json
{
  "id": "avatar_123",
  "userId": "user_123",
  "type": "upload",
  "url": "https://cdn.nestquest.app/avatars/user_123.jpg",
  "thumbnailUrl": "https://cdn.nestquest.app/avatars/user_123_thumb.jpg",
  "createdAt": "2025-11-07T14:30:00Z"
}
```

**File Requirements**:
- **Formats**: JPEG, PNG, WebP
- **Max size**: 5MB (before compression)
- **Min dimensions**: 200x200 pixels
- **Max dimensions**: 2048x2048 pixels
- **Aspect ratio**: Any (will be cropped to square)

**Processing**:
1. Image is validated
2. Image is cropped to square
3. Image is resized to 512x512
4. Image is compressed to <500KB
5. Thumbnail (128x128) is generated
6. Images are uploaded to CDN
7. URLs are returned

**Error Responses**:
- `400 Bad Request`: Invalid file format or size
- `401 Unauthorized`: Invalid or missing token
- `413 Payload Too Large`: File exceeds size limit
- `415 Unsupported Media Type`: Invalid file format

---

### Select Preset Avatar

Sets the user's avatar to a preset option.

**Endpoint**: `POST /avatars/preset`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "presetId": "preset_unicorn_01"
}
```

**Response**: `200 OK`
```json
{
  "id": "avatar_124",
  "userId": "user_123",
  "type": "preset",
  "url": "https://cdn.nestquest.app/presets/unicorn_01.png",
  "presetId": "preset_unicorn_01",
  "createdAt": "2025-11-07T14:35:00Z"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid preset ID
- `401 Unauthorized`: Invalid or missing token
- `403 Forbidden`: Preset locked (level requirement not met)
- `404 Not Found`: Preset not found

---

### Get Preset Avatars

Retrieves the list of available preset avatars.

**Endpoint**: `GET /avatars/presets`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `category` (optional): Filter by category (animals, emojis, characters, fantasy)
- `unlocked` (optional): Filter by unlock status (true/false)

**Response**: `200 OK`
```json
{
  "presets": [
    {
      "id": "preset_unicorn_01",
      "name": "Unicorn",
      "category": "fantasy",
      "url": "https://cdn.nestquest.app/presets/unicorn_01.png",
      "thumbnailUrl": "https://cdn.nestquest.app/presets/unicorn_01_thumb.png",
      "unlockLevel": 0,
      "unlocked": true
    },
    {
      "id": "preset_dragon_01",
      "name": "Dragon",
      "category": "fantasy",
      "url": "https://cdn.nestquest.app/presets/dragon_01.png",
      "thumbnailUrl": "https://cdn.nestquest.app/presets/dragon_01_thumb.png",
      "unlockLevel": 10,
      "unlocked": false
    }
  ],
  "total": 50,
  "categories": ["animals", "emojis", "characters", "fantasy"]
}
```

---

### Generate AI Avatar

Generates an AI avatar based on a text prompt.

**Endpoint**: `POST /avatars/ai`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "prompt": "A friendly robot with blue eyes",
  "style": "cartoon"
}
```

**Response**: `202 Accepted`
```json
{
  "jobId": "job_123",
  "status": "processing",
  "estimatedTime": 15
}
```

**Check Generation Status**:

**Endpoint**: `GET /avatars/ai/:jobId`

**Response**: `200 OK`
```json
{
  "jobId": "job_123",
  "status": "completed",
  "avatar": {
    "id": "avatar_125",
    "userId": "user_123",
    "type": "ai",
    "url": "https://cdn.nestquest.app/avatars/ai_user_123.png",
    "aiPrompt": "A friendly robot with blue eyes",
    "createdAt": "2025-11-07T14:40:00Z"
  }
}
```

**Status Values**:
- `processing`: Generation in progress
- `completed`: Avatar ready
- `failed`: Generation failed

**Error Responses**:
- `400 Bad Request`: Invalid prompt
- `401 Unauthorized`: Invalid or missing token
- `429 Too Many Requests`: Rate limit exceeded (max 5 per hour)

---

### Get Avatar History

Retrieves the user's avatar history.

**Endpoint**: `GET /avatars/history`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `limit` (optional): Number of results (default: 10, max: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**: `200 OK`
```json
{
  "avatars": [
    {
      "id": "avatar_125",
      "type": "ai",
      "url": "https://cdn.nestquest.app/avatars/ai_user_123.png",
      "createdAt": "2025-11-07T14:40:00Z"
    },
    {
      "id": "avatar_124",
      "type": "preset",
      "url": "https://cdn.nestquest.app/presets/unicorn_01.png",
      "presetId": "preset_unicorn_01",
      "createdAt": "2025-11-07T14:35:00Z"
    }
  ],
  "total": 15,
  "limit": 10,
  "offset": 0
}
```

---

## Achievement Endpoints

### Get User Achievements

Retrieves the authenticated user's achievements.

**Endpoint**: `GET /achievements`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `status` (optional): Filter by status (unlocked, locked, all) (default: all)
- `category` (optional): Filter by category (missions, social, growth, special)

**Response**: `200 OK`
```json
{
  "achievements": [
    {
      "id": "achievement_1",
      "name": "Profile Master",
      "description": "Complete your profile 100%",
      "icon": "https://cdn.nestquest.app/achievements/profile-master.png",
      "category": "growth",
      "rarity": "rare",
      "xpReward": 100,
      "unlocked": true,
      "unlockedAt": "2025-01-20T10:00:00Z",
      "progress": {
        "current": 100,
        "required": 100,
        "percentage": 100
      }
    },
    {
      "id": "achievement_2",
      "name": "Mission Master",
      "description": "Complete 50 missions",
      "icon": "https://cdn.nestquest.app/achievements/mission-master.png",
      "category": "missions",
      "rarity": "epic",
      "xpReward": 200,
      "unlocked": false,
      "progress": {
        "current": 25,
        "required": 50,
        "percentage": 50
      }
    }
  ],
  "stats": {
    "total": 30,
    "unlocked": 7,
    "locked": 23,
    "totalXpEarned": 450
  }
}
```

---

### Get Achievement Details

Retrieves details for a specific achievement.

**Endpoint**: `GET /achievements/:achievementId`

**Headers**:
```
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
{
  "id": "achievement_1",
  "name": "Profile Master",
  "description": "Complete your profile 100%",
  "icon": "https://cdn.nestquest.app/achievements/profile-master.png",
  "category": "growth",
  "rarity": "rare",
  "xpReward": 100,
  "unlockCriteria": {
    "type": "profile_completion",
    "requirement": 100
  },
  "unlocked": true,
  "unlockedAt": "2025-01-20T10:00:00Z",
  "progress": {
    "current": 100,
    "required": 100,
    "percentage": 100
  },
  "unlockedBy": 1250
}
```

---

## Permission Endpoints

### Get Family Member Permissions

Retrieves permissions for a specific family member.

**Endpoint**: `GET /family/members/:userId/permissions`

**Headers**:
```
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
{
  "userId": "user_789",
  "role": "child",
  "permissions": [
    "missions.view",
    "missions.complete",
    "budget.view",
    "calendar.view",
    "calendar.edit",
    "chat.view",
    "chat.send",
    "store.view"
  ],
  "customPermissions": [],
  "restrictions": {
    "spendingLimit": {
      "daily": 50,
      "weekly": 200,
      "monthly": 500,
      "requireApprovalAbove": 100
    },
    "screenTime": {
      "dailyLimit": 120,
      "allowedHours": {
        "start": "07:00",
        "end": "21:00"
      }
    },
    "quietHours": {
      "enabled": true,
      "start": "21:00",
      "end": "07:00"
    }
  }
}
```

---

### Update Member Permissions

Updates permissions for a family member (parent only).

**Endpoint**: `PUT /family/members/:userId/permissions`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "permissions": [
    "missions.view",
    "missions.complete",
    "budget.view"
  ],
  "restrictions": {
    "spendingLimit": {
      "daily": 50,
      "requireApprovalAbove": 100
    }
  }
}
```

**Response**: `200 OK`
```json
{
  "userId": "user_789",
  "permissions": [
    "missions.view",
    "missions.complete",
    "budget.view"
  ],
  "restrictions": {
    "spendingLimit": {
      "daily": 50,
      "requireApprovalAbove": 100
    }
  },
  "updatedAt": "2025-11-07T15:00:00Z"
}
```

**Validation**:
- Only parents can update permissions
- At least one parent must retain full permissions
- Cannot grant permissions higher than own role

**Error Responses**:
- `400 Bad Request`: Invalid permissions
- `401 Unauthorized`: Invalid or missing token
- `403 Forbidden`: Not authorized (not a parent)
- `409 Conflict`: Would remove last parent

---

## Statistics Endpoints

### Get User Statistics

Retrieves statistics for the authenticated user.

**Endpoint**: `GET /stats`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `timeRange` (optional): week, month, year, all (default: week)

**Response**: `200 OK`
```json
{
  "timeRange": "week",
  "xp": {
    "total": 350,
    "daily": [50, 45, 60, 55, 50, 45, 45],
    "breakdown": {
      "missions": 210,
      "achievements": 90,
      "streak": 50
    }
  },
  "missions": {
    "completed": 7,
    "pending": 3,
    "successRate": 95
  },
  "achievements": {
    "unlocked": 2,
    "progress": [
      {
        "id": "achievement_3",
        "name": "Streak Master",
        "progress": 85
      }
    ]
  },
  "streak": {
    "current": 12,
    "longest": 15,
    "multiplier": 2.2
  },
  "leaderboard": {
    "rank": 1,
    "totalMembers": 5,
    "rankChange": 2
  }
}
```

---

### Get XP History

Retrieves detailed XP history for the authenticated user.

**Endpoint**: `GET /stats/xp-history`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `startDate` (optional): ISO 8601 date (default: 30 days ago)
- `endDate` (optional): ISO 8601 date (default: today)
- `groupBy` (optional): day, week, month (default: day)

**Response**: `200 OK`
```json
{
  "history": [
    {
      "date": "2025-11-01",
      "xp": 50,
      "sources": {
        "missions": 30,
        "achievements": 20,
        "streak": 0
      }
    },
    {
      "date": "2025-11-02",
      "xp": 45,
      "sources": {
        "missions": 35,
        "achievements": 0,
        "streak": 10
      }
    }
  ],
  "total": 350,
  "average": 50
}
```

---

### Get Family Leaderboard

Retrieves the family leaderboard.

**Endpoint**: `GET /stats/leaderboard`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `timeRange` (optional): week, month, year, all (default: week)

**Response**: `200 OK`
```json
{
  "timeRange": "week",
  "leaderboard": [
    {
      "rank": 1,
      "userId": "user_123",
      "name": "Sarah Johnson",
      "avatar": "https://cdn.nestquest.app/avatars/user_123.jpg",
      "xp": 350,
      "rankChange": 2
    },
    {
      "rank": 2,
      "userId": "user_456",
      "name": "Michael Thompson",
      "avatar": "https://cdn.nestquest.app/avatars/user_456.jpg",
      "xp": 320,
      "rankChange": -1
    }
  ],
  "currentUser": {
    "rank": 1,
    "xp": 350
  }
}
```

---

## Sync Endpoints

### Sync Profile Changes

Syncs local profile changes to the server.

**Endpoint**: `POST /sync/profile`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "changes": [
    {
      "id": "change_1",
      "type": "profile_update",
      "timestamp": "2025-11-07T14:00:00Z",
      "data": {
        "bio": "Updated bio"
      }
    },
    {
      "id": "change_2",
      "type": "preference_update",
      "timestamp": "2025-11-07T14:05:00Z",
      "data": {
        "mode": "pro"
      }
    }
  ],
  "lastSyncAt": "2025-11-07T13:00:00Z"
}
```

**Response**: `200 OK`
```json
{
  "synced": 2,
  "conflicts": [],
  "serverChanges": [],
  "lastSyncAt": "2025-11-07T14:10:00Z"
}
```

**Conflict Resolution**:
- Strategy: Last-write-wins
- Server timestamp is authoritative
- Conflicts are returned for manual resolution if needed

---

## Error Responses

### Standard Error Format

All error responses follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "Additional context"
    }
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or missing authentication token |
| `FORBIDDEN` | 403 | User doesn't have permission |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `CONFLICT` | 409 | Resource conflict (e.g., username taken) |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `SERVER_ERROR` | 500 | Internal server error |

### Example Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Username is already taken",
    "details": {
      "field": "username",
      "value": "sarahj",
      "constraint": "unique"
    }
  }
}
```

---

## Rate Limiting

### Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `GET /profile` | 100 | 1 minute |
| `PATCH /profile` | 10 | 1 minute |
| `POST /avatars` | 5 | 1 hour |
| `POST /avatars/ai` | 5 | 1 hour |
| `GET /achievements` | 50 | 1 minute |
| `GET /stats/*` | 50 | 1 minute |

### Rate Limit Headers

All responses include rate limit headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1699372800
```

### Rate Limit Exceeded Response

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "details": {
      "limit": 5,
      "window": "1 hour",
      "resetAt": "2025-11-07T15:00:00Z"
    }
  }
}
```

---

## Webhooks

### Profile Updated

Triggered when a user's profile is updated.

**Event**: `profile.updated`

**Payload**:
```json
{
  "event": "profile.updated",
  "timestamp": "2025-11-07T14:25:00Z",
  "data": {
    "userId": "user_123",
    "changes": {
      "bio": "Updated bio text",
      "mode": "pro"
    }
  }
}
```

### Achievement Unlocked

Triggered when a user unlocks an achievement.

**Event**: `achievement.unlocked`

**Payload**:
```json
{
  "event": "achievement.unlocked",
  "timestamp": "2025-11-07T14:30:00Z",
  "data": {
    "userId": "user_123",
    "achievementId": "achievement_1",
    "achievementName": "Profile Master",
    "xpAwarded": 100
  }
}
```

### Level Up

Triggered when a user levels up.

**Event**: `user.level_up`

**Payload**:
```json
{
  "event": "user.level_up",
  "timestamp": "2025-11-07T14:35:00Z",
  "data": {
    "userId": "user_123",
    "fromLevel": 5,
    "toLevel": 6,
    "xpGained": 200,
    "rewards": {
      "tickets": 50,
      "unlockedAvatars": ["preset_dragon_01"]
    }
  }
}
```

---

## SDK Examples

### JavaScript/TypeScript

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://api.nestquest.app/v1',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});

// Get profile
const profile = await api.get('/profile');

// Update profile
const updated = await api.patch('/profile', {
  bio: 'New bio text',
  mode: 'pro',
});

// Upload avatar
const formData = new FormData();
formData.append('file', imageFile);
formData.append('type', 'upload');

const avatar = await api.post('/avatars', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
```

### React Native

```typescript
import { apiClient } from '@/services/api';

// Get profile
const getProfile = async () => {
  try {
    const response = await apiClient.get('/profile');
    return response.data;
  } catch (error) {
    console.error('Failed to get profile:', error);
    throw error;
  }
};

// Update profile
const updateProfile = async (updates) => {
  try {
    const response = await apiClient.patch('/profile', updates);
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      throw new Error('Username already taken');
    }
    throw error;
  }
};
```

---

## Changelog

### v1.0.0 (2025-11-07)
- Initial API release
- Profile CRUD endpoints
- Avatar upload and management
- Achievement system
- Permission management
- Statistics and leaderboard
- Sync endpoints

---

*Last updated: November 7, 2025*
