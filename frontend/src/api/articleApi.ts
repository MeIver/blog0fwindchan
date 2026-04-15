import api from './index'
import type { ArticleDetail, LikeResponse, RelatedArticle } from '@/types/article'
import type { Tag, TagWithArticles } from '@/types/tag'

/**
 * 获取文章详情（包含阅读量、点赞数和标签）
 */
export async function getArticleDetail(
  categorySlug: string,
  articleSlug: string
): Promise<ArticleDetail> {
  const response = await api.get(`/article/${categorySlug}/${articleSlug}`)
  return response.data
}

/**
 * 点赞文章
 */
export async function likeArticle(
  categorySlug: string,
  articleSlug: string
): Promise<LikeResponse> {
  const response = await api.post(`/article/${categorySlug}/${articleSlug}/like`)
  return response.data
}

/**
 * 获取相关文章推荐
 */
export async function getRelatedArticles(
  categorySlug: string,
  articleSlug: string,
  limit?: number
): Promise<RelatedArticle[]> {
  const params = limit ? { limit } : undefined
  const response = await api.get(`/article/${categorySlug}/${articleSlug}/related`, { params })
  return response.data.articles
}

/**
 * 获取所有标签
 */
export async function getAllTags(): Promise<Tag[]> {
  const response = await api.get('/tags')
  return response.data.tags
}

/**
 * 获取标签下的所有文章
 */
export async function getArticlesByTag(tagId: number): Promise<TagWithArticles> {
  const response = await api.get(`/tags/${tagId}/articles`)
  return response.data
}

/**
 * 创建标签（管理员）
 */
export async function createTag(name: string, color?: string): Promise<Tag> {
  const response = await api.post('/admin/tags', { name, color })
  return response.data.tag
}

/**
 * 更新标签（管理员）
 */
export async function updateTag(
  tagId: number,
  data: { name?: string; color?: string }
): Promise<Tag> {
  const response = await api.put(`/admin/tags/${tagId}`, data)
  return response.data.tag
}

/**
 * 删除标签（管理员）
 */
export async function deleteTag(tagId: number): Promise<void> {
  await api.delete(`/admin/tags/${tagId}`)
}
