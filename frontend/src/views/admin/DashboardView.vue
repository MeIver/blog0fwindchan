<!-- src/views/admin/DashboardView.vue -->
<template>
  <div class="dashboard-container">
    <h2 class="page-title-art">Dashboard</h2>

    <!-- Tab 切换栏 -->
    <div class="tabs-header">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ active: currentTab === tab.key }"
        @click="currentTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- 动态操作按钮：根据当前 Tab 变化 -->
    <div class="action-area" @click="handleCreate">
      <i class="fas" :class="createButtonIcon"></i>
      <span>&ensp;{{ createButtonText }}</span>
    </div>

    <div class="dashboard-content">
      <!-- 0. 数据概览 -->
      <div v-if="currentTab === 'overview'" class="tab-content">
        <div class="list-wrapper">
          <div v-if="statsLoading" class="loading">加载统计数据中...</div>
          <div v-else class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon articles">
                <i class="fas fa-file-alt"></i>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.article_count }}</div>
                <div class="stat-label">文章总数</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon comments">
                <i class="fas fa-comments"></i>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.comment_count }}</div>
                <div class="stat-label">评论总数</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon visits">
                <i class="fas fa-eye"></i>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.visit_count }}</div>
                <div class="stat-label">总访问量</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon friends">
                <i class="fas fa-link"></i>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.friend_count }}</div>
                <div class="stat-label">友链总数</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 1. 文章列表 -->
      <div v-if="currentTab === 'articles'" class="tab-content">
        <FilterBar v-model:searchText="articleSearchText" placeholder="搜索文章标题或分类..." />
        <div class="batch-action-bar" v-if="selectedArticleIds.length > 0">
          <span>已选择 {{ selectedArticleIds.length }} 篇文章</span>
          <button @click="batchDeleteArticles" class="batch-delete-btn">
            <i class="fas fa-trash"></i> 批量删除
          </button>
        </div>
        <div class="list-wrapper">
          <div v-if="articleStore.isLoading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th class="col-select">
                  <input
                    type="checkbox"
                    :checked="isAllArticlesSelected"
                    @change="toggleAllArticles"
                    class="checkbox-input"
                  />
                </th>
                <th class="col-title">标题</th>
                <th class="col-category">分类</th>
                <th class="col-date">日期</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="article in paginatedArticles" :key="article.id">
                <td class="col-select">
                  <input
                    type="checkbox"
                    :checked="selectedArticleIds.includes(article.id)"
                    @change="toggleArticleSelection(article.id)"
                    class="checkbox-input"
                  />
                </td>
                <td class="col-title" :title="article.title">{{ article.title }}</td>
                <td class="col-category">
                  <span class="badge">{{ article.category }}</span>
                </td>
                <td class="col-date">{{ formatDate(article.date) }}</td>
                <td class="action-cell col-action">
                  <button @click="editArticle(article)" class="icon-btn edit">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button @click="deleteArticle(article)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationControls :pagination="articlePagination" />
      </div>

      <!-- 2. 友链列表 -->
      <div v-else-if="currentTab === 'friends'" class="tab-content">
        <FilterBar
          v-model:searchText="friendSearchText"
          placeholder="搜索友链名称、链接或描述..."
        />
        <div class="batch-action-bar" v-if="selectedFriendIds.length > 0">
          <span>已选择 {{ selectedFriendIds.length }} 条友链</span>
          <button @click="batchDeleteFriends" class="batch-delete-btn">
            <i class="fas fa-trash"></i> 批量删除
          </button>
        </div>
        <div class="list-wrapper">
          <div v-if="friendStore.loading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th class="col-select">
                  <input
                    type="checkbox"
                    :checked="isAllFriendsSelected"
                    @change="toggleAllFriends"
                    class="checkbox-input"
                  />
                </th>
                <th class="col-name">名称</th>
                <th class="col-url">链接</th>
                <th class="col-desc">描述</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="friend in paginatedFriends" :key="friend.id">
                <td class="col-select">
                  <input
                    type="checkbox"
                    :checked="selectedFriendIds.includes(friend.id)"
                    @change="toggleFriendSelection(friend.id)"
                    class="checkbox-input"
                  />
                </td>
                <td class="col-name">
                  <div class="flex-center">
                    <img :src="friend.avatar || '/favicon.png'" class="mini-avatar" />
                    <span class="text-truncate">{{ friend.name }}</span>
                  </div>
                </td>
                <td class="col-url url-col" :title="friend.url">{{ friend.url }}</td>
                <td class="col-desc" :title="friend.desc">{{ friend.desc }}</td>
                <td class="action-cell col-action">
                  <button @click="modalStore.openFriendModal(friend)" class="icon-btn edit">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button @click="deleteFriend(friend.id)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationControls :pagination="friendPagination" />
      </div>

      <!-- 3. 画廊列表 -->
      <div v-else-if="currentTab === 'gallery'" class="tab-content">
        <FilterBar v-model:searchText="gallerySearchText" placeholder="搜索作品标题或描述..." />
        <div class="list-wrapper">
          <div v-if="artworkStore.loading" class="loading">加载中...</div>
          <div v-else class="gallery-grid">
            <div v-for="work in paginatedGallery" :key="work.id" class="gallery-item">
              <img :src="work.thumbnail" loading="lazy" />
              <div class="gallery-info">
                <h4>{{ work.title }}</h4>
                <div class="gallery-actions">
                  <button @click="modalStore.openArtworkModal(work)" class="icon-btn edit">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button @click="deleteArtwork(work.id)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <PaginationControls :pagination="galleryPagination" />
      </div>

      <!-- 4. 计划列表 -->
      <div v-else-if="currentTab === 'plans'" class="tab-content">
        <FilterBar v-model:searchText="planSearchText" placeholder="搜索计划内容..." />
        <div class="list-wrapper">
          <div v-if="activityStore.isLoadingPlans" class="loading">加载中...</div>
          <table v-else class="data-table plan-table">
            <thead>
              <tr>
                <th class="col-status">状态</th>
                <th class="col-content">计划内容</th>
                <th class="col-date">更新日期</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="plan in paginatedPlans" :key="plan.id">
                <td class="col-status">
                  <span class="badge" :class="`badge-${plan.status}`">
                    {{
                      plan.status === 'todo'
                        ? '📌 待办'
                        : plan.status === 'doing'
                          ? '🔥 进行中'
                          : '✅ 已完成'
                    }}
                  </span>
                </td>
                <td class="col-content" :title="plan.content">{{ plan.content }}</td>
                <td class="col-date">{{ plan.update_date }}</td>
                <td class="action-cell col-action">
                  <button @click="movePlanUp(plan)" class="icon-btn edit" title="上移">
                    <i class="fas fa-arrow-up"></i>
                  </button>
                  <button @click="movePlanDown(plan)" class="icon-btn edit" title="下移">
                    <i class="fas fa-arrow-down"></i>
                  </button>
                  <button @click="modalStore.openPlanModal(plan)" class="icon-btn edit">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button @click="deletePlan(plan.id)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationControls :pagination="planPagination" />
      </div>

      <!-- 5. 投喂列表 -->
      <div v-else-if="currentTab === 'sponsors'" class="tab-content">
        <FilterBar v-model:searchText="sponsorSearchText" placeholder="搜索投喂大佬昵称或留言..." />
        <div class="list-wrapper">
          <div v-if="sponsorStore.loading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th class="col-name">大佬信息</th>
                <th class="col-content">留言寄语</th>
                <th class="col-date">日期</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sponsor in paginatedSponsors" :key="sponsor.id">
                <td class="col-name">
                  <div class="flex-center">
                    <img :src="sponsor.avatar || '/favicon.png'" class="mini-avatar" />
                    <span class="text-truncate" :title="sponsor.name">{{ sponsor.name }}</span>
                  </div>
                </td>
                <td class="col-content" :title="sponsor.message">
                  <span class="text-truncate">{{ sponsor.message || '（留下一抹星光...）' }}</span>
                </td>
                <td class="col-date">{{ sponsor.date }}</td>
                <td class="action-cell col-action">
                  <button @click="modalStore.openSponsorModal(sponsor)" class="icon-btn edit">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button @click="deleteSponsor(sponsor.id)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationControls :pagination="sponsorPagination" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useArticleStore, type ArticleSummary } from '@/views/stores/articleStore'
import { useArtworkStore } from '@/views/stores/artworkStore'
import { useFriendStore } from '@/views/stores/friendStore'
import { useGlobalModalStore } from '@/views/stores/globalModalStore'
import { useSettingsStore } from '@/views/stores/useSettingsStore'
import { useArticleContent } from '@/composables/useArticleContent'
import { PlanItem, useActivityStore } from '@/views/stores/activityStore'
import { useSponsorStore } from '@/views/stores/sponsorStore'
import { useToast } from '@/composables/useToast'
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

import PaginationControls from '@/components/common/PaginationControls.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import api from '@/api'

import '@/styles/pageTitleArt.css'

type ArticleWithCategory = ArticleSummary & { category: string }

const router = useRouter()
const { formatDate } = useArticleContent()
const { notify, confirm } = useToast()

// Stores
const articleStore = useArticleStore()
const friendStore = useFriendStore()
const artworkStore = useArtworkStore()
const modalStore = useGlobalModalStore()
const settingsStore = useSettingsStore()
const activityStore = useActivityStore()
const sponsorStore = useSponsorStore()

// Tabs 配置
const tabs = [
  { key: 'overview', label: '数据概览' },
  { key: 'articles', label: '文章管理' },
  { key: 'gallery', label: '画廊管理' },
  { key: 'friends', label: '友链管理' },
  { key: 'sponsors', label: '投喂管理' },
  { key: 'plans', label: '计划管理' },
] as const
const currentTab = ref<(typeof tabs)[number]['key']>('overview')

// --- 统计数据 ---
const stats = ref({
  article_count: 0,
  comment_count: 0,
  visit_count: 0,
  friend_count: 0,
})
const statsLoading = ref(false)

const fetchStats = async () => {
  statsLoading.value = true
  try {
    const res = await api.get('/admin/stats')
    stats.value = res.data
  } catch (error) {
    console.error('获取统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

// --- 数据加载 ---
onMounted(() => {
  refreshAllData()
})

const refreshAllData = () => {
  fetchStats()
  articleStore.fetchArticleIndex(true) // 强制刷新
  friendStore.fetchFriends(true) // 强制刷新
  artworkStore.fetchArtworks()
  activityStore.fetchPlans()
  sponsorStore.fetchSponsors()
}

// --- 顶部按钮逻辑 ---
const createButtonText = computed(() => {
  switch (currentTab.value) {
    case 'overview':
      return '刷新数据'
    case 'friends':
      return '有新朋友'
    case 'gallery':
      return '传新作品'
    case 'plans':
      return '定新计划'
    case 'sponsors':
      return '感谢投喂'
    default:
      return '写新文章'
  }
})

const createButtonIcon = computed(() => {
  if (currentTab.value === 'overview') return 'fa-sync'
  if (currentTab.value === 'gallery') return 'fa-image'
  if (currentTab.value === 'plans') return 'fa-list-check'
  if (currentTab.value === 'sponsors') return 'fa-gift'
  return 'fa-pencil-alt'
})

const handleCreate = () => {
  if (currentTab.value === 'overview') {
    refreshAllData()
    notify({ type: 'success', message: '数据已刷新！' })
  } else if (currentTab.value === 'articles') {
    router.push({ name: 'EditorCreate' })
  } else if (currentTab.value === 'friends') {
    modalStore.openFriendModal(null)
  } else if (currentTab.value === 'plans') {
    modalStore.openPlanModal(null)
  } else if (currentTab.value === 'sponsors') {
    modalStore.openSponsorModal(null)
  } else {
    modalStore.openArtworkModal(null)
  }
}

// =========================================
// 批量选择功能
// =========================================

// --- 文章批量选择 ---
const selectedArticleIds = ref<string[]>([])

const toggleArticleSelection = (id: string) => {
  const index = selectedArticleIds.value.indexOf(id)
  if (index > -1) {
    selectedArticleIds.value.splice(index, 1)
  } else {
    selectedArticleIds.value.push(id)
  }
}

const toggleAllArticles = () => {
  if (selectedArticleIds.value.length === paginatedArticles.value.length) {
    selectedArticleIds.value = []
  } else {
    selectedArticleIds.value = paginatedArticles.value.map((a) => a.id)
  }
}

const isAllArticlesSelected = computed(() => {
  return (
    paginatedArticles.value.length > 0 &&
    selectedArticleIds.value.length === paginatedArticles.value.length
  )
})

const batchDeleteArticles = async () => {
  if (selectedArticleIds.value.length === 0) {
    notify({ type: 'info', message: '请先选择要删除的文章！' })
    return
  }

  const isConfirmed = await confirm(
    `将会永久删除 ${selectedArticleIds.value.length} 篇文章！`,
    '确定批量删除吗OAO？',
  )

  if (isConfirmed) {
    await api.delete('/articles/batch', { data: { ids: selectedArticleIds.value } })
    await articleStore.fetchArticleIndex(true)
    selectedArticleIds.value = []
    notifyDeleteSuccess()
  }
}

// --- 友链批量选择 ---
const selectedFriendIds = ref<string[]>([])

const toggleFriendSelection = (id: string) => {
  const index = selectedFriendIds.value.indexOf(id)
  if (index > -1) {
    selectedFriendIds.value.splice(index, 1)
  } else {
    selectedFriendIds.value.push(id)
  }
}

const toggleAllFriends = () => {
  if (selectedFriendIds.value.length === paginatedFriends.value.length) {
    selectedFriendIds.value = []
  } else {
    selectedFriendIds.value = paginatedFriends.value.map((f) => f.id)
  }
}

const isAllFriendsSelected = computed(() => {
  return (
    paginatedFriends.value.length > 0 &&
    selectedFriendIds.value.length === paginatedFriends.value.length
  )
})

const batchDeleteFriends = async () => {
  if (selectedFriendIds.value.length === 0) {
    notify({ type: 'info', message: '请先选择要删除的友链！' })
    return
  }

  const isConfirmed = await confirm(
    `将会永久删除 ${selectedFriendIds.value.length} 条友链！`,
    '确定批量删除吗OAO？',
  )

  if (isConfirmed) {
    await api.delete('/friends/batch', { data: { ids: selectedFriendIds.value } })
    await friendStore.fetchFriends(true)
    selectedFriendIds.value = []
    notifyDeleteSuccess()
  }
}

// =========================================
// 搜索与分页逻辑
// =========================================

// --- 1. 文章搜索与分页 ---
const articleSearchText = ref('')
const articlePage = ref(1)
// 使用后台专属配置
const articlePageSize = computed(() => settingsStore.pagination.adminArticles)

watch(
  () => currentTab.value,
  (newTab) => {
    if (newTab !== 'articles') {
      selectedArticleIds.value = []
    }
    if (newTab !== 'friends') {
      selectedFriendIds.value = []
    }
  },
)

const allArticles = computed<ArticleWithCategory[]>(() => {
  return Object.entries(articleStore.articles).flatMap(([category, articles]) =>
    articles.map((article) => ({ ...article, category })),
  )
})

const filteredArticles = computed(() => {
  const text = articleSearchText.value.toLowerCase()
  if (!text) return allArticles.value
  return allArticles.value.filter(
    (article) =>
      article.title.toLowerCase().includes(text) || article.category.toLowerCase().includes(text),
  )
})

const paginatedArticles = computed(() => {
  const start = (articlePage.value - 1) * articlePageSize.value
  const end = start + articlePageSize.value
  return filteredArticles.value.slice(start, end)
})

const articlePagination = computed(() => ({
  currentPage: articlePage.value,
  totalPages: Math.ceil(filteredArticles.value.length / articlePageSize.value) || 1,
  prevPage: () => {
    if (articlePage.value > 1) articlePage.value--
  },
  nextPage: () => {
    if (articlePage.value < articlePagination.value.totalPages) articlePage.value++
  },
}))

// 监听搜索或分页大小变化，重置页码
watch([articleSearchText, articlePageSize], () => {
  articlePage.value = 1
})

// --- 2. 友链搜索与分页 ---
const friendSearchText = ref('')
const friendPage = ref(1)
// 使用后台专属配置
const friendPageSize = computed(() => settingsStore.pagination.adminFriends)

const filteredFriends = computed(() => {
  const text = friendSearchText.value.toLowerCase()
  if (!text) return friendStore.friends
  return friendStore.friends.filter(
    (friend) =>
      friend.name.toLowerCase().includes(text) ||
      friend.url?.toLowerCase().includes(text) ||
      friend.desc?.toLowerCase().includes(text),
  )
})

const paginatedFriends = computed(() => {
  const start = (friendPage.value - 1) * friendPageSize.value
  const end = start + friendPageSize.value
  return filteredFriends.value.slice(start, end)
})

const friendPagination = computed(() => ({
  currentPage: friendPage.value,
  totalPages: Math.ceil(filteredFriends.value.length / friendPageSize.value) || 1,
  prevPage: () => {
    if (friendPage.value > 1) friendPage.value--
  },
  nextPage: () => {
    if (friendPage.value < friendPagination.value.totalPages) friendPage.value++
  },
}))

watch([friendSearchText, friendPageSize], () => {
  friendPage.value = 1
})

// --- 3. 画廊搜索与分页 ---
const gallerySearchText = ref('')
const galleryPage = ref(1)
// 使用后台专属配置
const galleryPageSize = computed(() => settingsStore.pagination.adminGallery)

const filteredGallery = computed(() => {
  const text = gallerySearchText.value.toLowerCase()
  if (!text) return artworkStore.artworks
  return artworkStore.artworks.filter(
    (work) =>
      work.title?.toLowerCase().includes(text) || work.description?.toLowerCase().includes(text),
  )
})

const paginatedGallery = computed(() => {
  const start = (galleryPage.value - 1) * galleryPageSize.value
  const end = start + galleryPageSize.value
  return filteredGallery.value.slice(start, end)
})

const galleryPagination = computed(() => ({
  currentPage: galleryPage.value,
  totalPages: Math.ceil(filteredGallery.value.length / galleryPageSize.value) || 1,
  prevPage: () => {
    if (galleryPage.value > 1) galleryPage.value--
  },
  nextPage: () => {
    if (galleryPage.value < galleryPagination.value.totalPages) galleryPage.value++
  },
}))

watch([gallerySearchText, galleryPageSize], () => {
  galleryPage.value = 1
})

// --- 4. 计划搜索与分页 ---
const planSearchText = ref('')
const planPage = ref(1)
// 使用后台专属配置
const planPageSize = computed(() => settingsStore.pagination.adminPlans)

const filteredPlans = computed(() => {
  const text = planSearchText.value.toLowerCase()
  if (!text) return activityStore.plans
  return activityStore.plans.filter((plan) => plan.content.toLowerCase().includes(text))
})
const paginatedPlans = computed(() => {
  const start = (planPage.value - 1) * planPageSize.value
  const end = start + planPageSize.value
  return filteredPlans.value.slice(start, end)
})
const planPagination = computed(() => ({
  currentPage: planPage.value,
  totalPages: Math.ceil(filteredPlans.value.length / planPageSize.value) || 1,
  prevPage: () => {
    if (planPage.value > 1) planPage.value--
  },
  nextPage: () => {
    if (planPage.value < planPagination.value.totalPages) planPage.value++
  },
}))
watch([planSearchText, planPageSize], () => {
  planPage.value = 1
})

// --- 5. 投喂搜索与分页 ---
const sponsorSearchText = ref('')
const sponsorPage = ref(1)
// 使用后台专属配置
const sponsorPageSize = computed(() => settingsStore.pagination.adminSponsors || 10)

const filteredSponsors = computed(() => {
  const text = sponsorSearchText.value.toLowerCase()
  if (!text) return sponsorStore.sponsors
  return sponsorStore.sponsors.filter(
    (sp) =>
      sp.name.toLowerCase().includes(text) ||
      (sp.message && sp.message.toLowerCase().includes(text)),
  )
})
const paginatedSponsors = computed(() => {
  const start = (sponsorPage.value - 1) * sponsorPageSize.value
  const end = start + sponsorPageSize.value
  return filteredSponsors.value.slice(start, end)
})
const sponsorPagination = computed(() => ({
  currentPage: sponsorPage.value,
  totalPages: Math.ceil(filteredSponsors.value.length / sponsorPageSize.value) || 1,
  prevPage: () => {
    if (sponsorPage.value > 1) sponsorPage.value--
  },
  nextPage: () => {
    if (sponsorPage.value < sponsorPagination.value.totalPages) sponsorPage.value++
  },
}))
watch([sponsorSearchText, sponsorPageSize], () => {
  sponsorPage.value = 1
})

// =========================================
// CRUD 操作逻辑
// =========================================

const notifyDeleteSuccess = () => {
  notify({
    type: 'success',
    title: '删除成功了哦！OvO',
    message: `如果列表中显示依然存在，请尝试刷新页面的啦-v-`,
  })
}

// --- 文章操作 ---
const editArticle = (article: ArticleWithCategory) => {
  router.push({ name: 'EditorEdit', params: { category: article.category, slug: article.id } })
}

const deleteArticle = async (article: ArticleWithCategory) => {
  const isConfirmed = await confirm(
    '确定删除吗OAO？将会永久消失哦（真的很久！）',
    `${article.title}`,
  )

  if (isConfirmed) {
    await api.delete(`/articles/${article.id}`)
    await articleStore.fetchArticleIndex(true)
    notifyDeleteSuccess()
  }
}

// --- 友链操作 ---
const deleteFriend = async (id: string) => {
  const isConfirmed = await confirm('将会永久消失！（真的很久！）', '确定删除该友链吗OAO？')

  if (isConfirmed) {
    await friendStore.deleteFriend(id)
    await friendStore.fetchFriends(true)
    notifyDeleteSuccess()
  }
}

// --- 画廊操作 ---
const deleteArtwork = async (id: string) => {
  const isConfirmed = await confirm('将会永久消失！（真的很久！）', '确定删除该作品吗OAO？')

  if (isConfirmed) {
    await artworkStore.deleteArtwork(id)
    await artworkStore.fetchArtworks()
    notifyDeleteSuccess()
  }
}

// --- 计划操作 ---

/**
 * 交换两个计划项的顺序，并同步至远端服务器。
 *
 * @param indexA - 第一个计划项的数组索引。
 * @param indexB - 第二个计划项的数组索引。
 */
const swapPlanOrder = async (indexA: number, indexB: number) => {
  const plans = activityStore.plans

  // 在本地数组中交换位置以实现 UI 的即时响应
  const temp = plans[indexA]
  plans[indexA] = plans[indexB]
  plans[indexB] = temp
  // 重新分配全局的 sort_order 保证连续且无冲突
  const payload = plans.map((p, index) => {
    p.sort_order = index
    return {
      id: p.id,
      sort_order: index,
    }
  })
  try {
    await activityStore.reorderPlans(payload)
  } catch (error) {
    notify({
      type: 'error',
      title: '排序保存失败',
      message: `${error}`,
    })
    // 发生异常时回退到服务器数据
    await activityStore.fetchPlans()
  }
}

const movePlanUp = async (plan: PlanItem) => {
  const index = activityStore.plans.findIndex((p) => p.id === plan.id)
  if (index > 0) {
    await swapPlanOrder(index, index - 1)
  } else {
    notify({ type: 'info', message: '已经是第一个啦，不能再往上咧0w0' })
  }
}

const movePlanDown = async (plan: PlanItem) => {
  const index = activityStore.plans.findIndex((p) => p.id === plan.id)
  if (index >= 0 && index < activityStore.plans.length - 1) {
    await swapPlanOrder(index, index + 1)
  } else {
    notify({ type: 'info', message: '已经是最后一个啦，踩到底咯qwq' })
  }
}

const deletePlan = async (id: number) => {
  const isConfirmed = await confirm('将会永久消失！（真的很久！）', '确定要删除这个计划吗OAO？')
  if (isConfirmed) {
    await activityStore.deletePlan(id)
    await activityStore.fetchPlans()
    notifyDeleteSuccess()
  }
}

// --- 投喂操作 ---
const deleteSponsor = async (id: number) => {
  const isConfirmed = await confirm('将会永久消失！（真的很久！）', '确定要删除这条投喂记录吗OAO？')
  if (isConfirmed) {
    await sponsorStore.deleteSponsor(id)
    await sponsorStore.fetchSponsors()
    notifyDeleteSuccess()
  }
}
</script>

<style scoped>
/* =========================================
 0. 数据概览统计卡片
 ========================================= */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  padding: 0;
}

.stat-card {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.35);
  transition: all 0.3s var(--aero-animation);
  position: relative;
  overflow: hidden;
}

.dark-theme .stat-card {
  background: rgba(0, 0, 0, 0.6);
  border-color: rgba(255, 255, 255, 0.05);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.stat-card:nth-child(1)::before {
  background: linear-gradient(90deg, #0077ff, #00bbff);
}
.stat-card:nth-child(2)::before {
  background: linear-gradient(90deg, #ff6b6b, #ff8e8e);
}
.stat-card:nth-child(3)::before {
  background: linear-gradient(90deg, #43e97b, #65d6a6);
}
.stat-card:nth-child(4)::before {
  background: linear-gradient(90deg, #a855f7, #c084fc);
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  margin-bottom: 1rem;
}

.stat-icon.articles {
  background: rgba(0, 119, 255, 0.15);
  color: #0077ff;
}

.stat-icon.comments {
  background: rgba(255, 107, 107, 0.15);
  color: #ff6b6b;
}

.stat-icon.visits {
  background: rgba(67, 233, 123, 0.15);
  color: #10b981;
}

.stat-icon.friends {
  background: rgba(168, 85, 247, 0.15);
  color: #a855f7;
}

.stat-info {
  text-align: left;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-color-primary);
  line-height: 1;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.95rem;
  color: var(--text-color-secondary);
  font-weight: 500;
}

/* =========================================
 0.5. 批量操作栏与复选框
 ========================================= */
.batch-action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1rem;
  margin-bottom: 1rem;
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 12px;
  color: #ff6b6b;
  font-weight: 500;
  animation: slideDown 0.3s var(--aero-animation);
  backdrop-filter: blur(10px);
}

.dark-theme .batch-action-bar {
  background: rgba(255, 107, 107, 0.15);
  border-color: rgba(255, 107, 107, 0.25);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.batch-delete-btn {
  background: #ff6b6b;
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s var(--aero-animation);
  font-size: 0.9rem;
}

.batch-delete-btn:hover {
  background: #ff5252;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

.col-select {
  width: 50px;
  min-width: 50px;
  text-align: center;
  flex-shrink: 0;
}

.checkbox-input {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #0077ff;
}

/* =========================================
 1. 基础布局容器
 ========================================= */
.dashboard-container {
  width: 100%;
  min-height: inherit;
}

.dashboard-content {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 1rem;
  position: relative;
}

/* =========================================
 2. 顶部操作区
 ========================================= */

.action-area {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 50px;
  cursor: pointer;
  transition: all 0.3s var(--aero-animation);
  padding: 0 1rem;
  text-decoration: none;
  color: black;
  font-weight: 500;
  background-color: rgba(255, 255, 255, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.dark-theme .action-area {
  color: white;
  border-left-color: rgba(255, 255, 255, 0.05);
  background-color: rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 0.05);
}

.action-area:hover {
  background-color: rgb(0, 119, 255);
  color: white;
}

.action-area:hover i {
  transform: translateX(3px);
  color: white;
}

.action-area i {
  font-size: 1.1em;
  transition: transform 0.3s var(--aero-animation);
  color: var(--accent-color);
  margin-right: 4px;
}

/* =========================================
 3. 标签页切换
 ========================================= */
.tabs-header {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  background-color: rgba(255, 255, 255, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.35);
  overflow: hidden;
  min-height: 50px;
}

.dark-theme .tabs-header {
  background-color: rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 0.05);
}

.tab-btn {
  flex: 1;
  position: relative;
  border: none;
  background: transparent;
  padding: 1rem 0;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  color: var(--text-color-secondary);
  transition: color 0.3s ease;
  z-index: 1;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
}

.tab-btn:last-child {
  border-right: none;
}

.tab-btn:hover {
  color: var(--accent-color);
  background-color: rgba(0, 119, 255, 0.1);
}

.dark-theme .tab-btn:hover {
  background-color: rgba(0, 102, 219, 0.1);
}

.tab-btn.active {
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.tab-btn::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgb(0, 119, 255);
  z-index: -1;
  opacity: 0;
  transform: skewX(-20deg) translateX(-20%);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 120%;
  margin-left: -10%;
}

.dark-theme .tab-btn::before {
  background: rgb(0, 102, 219);
}

.tab-btn.active::before {
  opacity: 1;
  transform: skewX(-20deg) translateX(0);
}

@media (max-width: 768px) {
  .tab-btn {
    padding: 0.8rem 0;
    font-size: 0.9rem;
  }
}

/* =========================================
 4. 列表容器
 ========================================= */
.list-wrapper {
  margin: 0;
  padding: 1rem;
  background-color: rgba(255, 255, 255, 0.75);
  border-radius: 12px;
  overflow-x: auto;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
  backdrop-filter: blur(10px);
}

.dark-theme .list-wrapper {
  background-color: rgba(0, 0, 0, 0.6);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
}

/* =========================================
 5. 表格样式
 ========================================= */
.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  color: inherit;
  table-layout: fixed;
}

.data-table th,
.data-table td {
  padding: 1rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  vertical-align: middle;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dark-theme .data-table th,
.dark-theme .data-table td {
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

.data-table th {
  font-weight: 600;
  color: var(--accent-color);
  background: rgba(0, 119, 255, 0.08);
  border-bottom: 2px solid rgba(0, 119, 255, 0.2);
}

.dark-theme .data-table th {
  background: rgba(0, 119, 255, 0.15);
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);
}

.data-table tr {
  transition: background-color 0.2s ease;
}

.data-table tr:hover {
  background: rgba(0, 119, 255, 0.05);
}

.dark-theme .data-table tr:hover {
  background: rgba(255, 255, 255, 0.03);
}

/* =========================================
 6. 列宽控制与文本截断
 ========================================= */

/* 计划管理 */
.col-status {
  width: 110px;
  flex-shrink: 0;
}

.col-date {
  width: 130px;
  flex-shrink: 0;
}

.col-action {
  width: 180px;
  min-width: 180px;
  text-align: right;
  flex-shrink: 0;
}

/* 计划内容 */
.col-content {
  width: auto;
  white-space: normal;
  word-break: break-all;
}

/* 文章、友链等其他页面的 */
.col-title {
  width: 40%;
}

.col-category {
  width: 15%;
}

.col-name {
  width: 25%;
}

.col-url {
  width: 35%;
}

.col-desc {
  width: 25%;
}

/* 文本截断辅助类 */
.text-truncate {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 徽章 */
.badge {
  background: rgba(0, 119, 255, 0.1);
  color: #0077ff;
  border: 1px solid rgba(0, 119, 255, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 16px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: capitalize;
  display: inline-block;
}

.dark-theme .badge {
  color: #a0c8ff;
  background: rgba(0, 119, 255, 0.2);
  border-color: rgba(0, 119, 255, 0.3);
}

/* 友链头像与布局 */
.flex-center {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
}

.mini-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.url-col {
  color: #888;
  font-size: 0.9em;
  font-family: monospace;
}

.dark-theme .url-col {
  color: #aaa;
}

/* =========================================
 7. 操作按钮
 ========================================= */
.action-cell {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  overflow: visible;
}

/* 适配移动端：在小屏幕上隐藏次要列 */
@media (max-width: 768px) {
  .col-date {
    display: none;
  }

  .col-action {
    width: 140px;
    min-width: 140px;
  }

  .col-content {
    font-size: 0.9rem;
  }
}

.icon-btn {
  background: rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(0, 0, 0, 0.1);
  color: var(--text-color-secondary);
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0;
  flex-shrink: 0;
}

.dark-theme .icon-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #b0b0b0;
}

.icon-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  border-color: rgba(0, 0, 0, 0.2);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.dark-theme .icon-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.icon-btn.edit:hover {
  color: #43e97b;
  border-color: rgba(67, 233, 123, 0.3);
  background: rgba(67, 233, 123, 0.1);
}

.icon-btn.del:hover {
  color: #ff6b6b;
  border-color: rgba(255, 107, 107, 0.3);
  background: rgba(255, 107, 107, 0.1);
}

/* =========================================
 8. 画廊网格
 ========================================= */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.5rem;
  padding: 0.5rem;
}

.gallery-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 12px;
  overflow: hidden;
  background: #eee;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .gallery-item {
  background: #2a2a2a;
  border-color: rgba(255, 255, 255, 0.05);
}

.gallery-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.gallery-item:hover img {
  transform: translateY(-8px);
}

.gallery-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  color: white;
  padding: 0.8rem;
  transform: translateY(100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 0 0 12px 12px;
}

/* 移动端或悬停时显示信息 */
.gallery-item:hover .gallery-info {
  transform: translateY(0);
}

.gallery-info h4 {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 60%;
}

.gallery-actions {
  display: flex;
  gap: 0.5rem;
}

.gallery-actions .icon-btn {
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: #ddd;
}

.gallery-actions .icon-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

/* =========================================
 9. 加载状态
 ========================================= */
.loading {
  text-align: center;
  padding: 2rem;
  color: var(--text-color-secondary);
  font-style: italic;
}

/* =========================================
 10. 响应式适配
 ========================================= */
@media (max-width: 768px) {
  .dashboard-content {
    padding: 0.5rem;
    margin: 1rem auto;
  }

  .list-wrapper {
    padding: 0.5rem;
  }

  /* 移动端表格列宽调整 */
  .data-table th,
  .data-table td {
    padding: 0.75rem 0.5rem;
    font-size: 0.85rem;
  }

  /* 隐藏次要列以节省空间 */
  .col-date {
    display: none;
  }

  /* 调整剩余列宽 */
  .col-title {
    width: 50%;
  }
  .col-category {
    width: 25%;
  }
  .col-action {
    width: 25%;
  }

  .col-name {
    width: 30%;
  }
  .col-url {
    width: 40%;
  }
  .col-desc {
    display: none;
  } /* 移动端隐藏描述列 */

  /* 徽章缩小 */
  .badge {
    padding: 0.15rem 0.5rem;
    font-size: 0.75rem;
  }

  .tab-btn {
    padding: 0.5rem 1rem;
    font-size: 0.85rem;
  }

  /* 画廊双列布局 */
  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.8rem;
  }

  /* 移动端画廊信息常驻显示，防止无法操作 */
  .gallery-info {
    transform: translateY(0);
    padding: 0.5rem;
  }

  .gallery-info h4 {
    font-size: 0.8rem;
  }
}
</style>
