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
      <!-- 1. 文章列表 -->
      <div v-if="currentTab === 'articles'" class="tab-content">
        <FilterBar v-model:searchText="articleSearchText" placeholder="搜索文章标题或分类..." />
        <div class="list-wrapper">
          <div v-if="articleStore.isLoading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th class="col-title">标题</th>
                <th class="col-category">分类</th>
                <th class="col-date">日期</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="article in paginatedArticles" :key="article.id">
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
        <div class="list-wrapper">
          <div v-if="friendStore.loading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th class="col-name">名称</th>
                <th class="col-url">链接</th>
                <th class="col-desc">描述</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="friend in paginatedFriends" :key="friend.id">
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

      <!-- 6. 说说管理 -->
      <div v-else-if="currentTab === 'moments'" class="tab-content">
        <FilterBar v-model:searchText="momentSearchText" placeholder="搜索说说内容..." />
        <div class="list-wrapper">
          <div v-if="momentStore.loading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th style="width: 50%">内容</th>
                <th class="col-date">发布时间</th>
                <th style="width: 80px">点赞</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="moment in paginatedMoments" :key="moment.id">
                <td :title="moment.content">
                  <span class="text-truncate">{{ moment.content }}</span>
                  <span v-if="moment.mood" class="badge" style="margin-left: 8px">{{ getMoodEmoji(moment.mood) }}</span>
                  <span v-if="moment.images && moment.images.length > 0" style="margin-left: 8px; font-size: 0.8rem; opacity: 0.6">
                    📷 {{ moment.images.length }}图
                  </span>
                </td>
                <td class="col-date">{{ moment.create_date }}</td>
                <td><i class="fas fa-heart" style="color: #ff6b6b"></i> {{ moment.likes }}</td>
                <td class="action-cell col-action">
                  <button @click="deleteMoment(moment.id)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationControls :pagination="momentPagination" />
      </div>

      <!-- 7. 公告管理 -->
      <div v-else-if="currentTab === 'announcements'" class="tab-content">
        <div class="list-wrapper">
          <div v-if="announcementStore.loading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th style="width: 50%">公告内容</th>
                <th class="col-date">发布时间</th>
                <th style="width: 80px">优先级</th>
                <th style="width: 80px">状态</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="announcement in announcementStore.adminAnnouncements" :key="announcement.id">
                <td :title="announcement.content">
                  <span class="text-truncate">{{ announcement.content }}</span>
                </td>
                <td class="col-date">{{ announcement.create_date }}</td>
                <td><span class="badge">{{ announcement.priority }}</span></td>
                <td>
                  <span class="badge" :class="announcement.active ? 'badge-doing' : ''">
                    {{ announcement.active ? '启用' : '停用' }}
                  </span>
                </td>
                <td class="action-cell col-action">
                  <button @click="modalStore.openAnnouncementModal(announcement)" class="icon-btn edit">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button @click="deleteAnnouncement(announcement.id)" class="icon-btn del">
                    <i class="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 8. 友链申请管理 -->
      <div v-else-if="currentTab === 'friendRequests'" class="tab-content">
        <div class="list-wrapper">
          <div v-if="friendRequestStore.loading" class="loading">加载中...</div>
          <table v-else class="data-table">
            <thead>
              <tr>
                <th class="col-name">站点信息</th>
                <th class="col-desc">站点描述</th>
                <th style="width: 100px">状态</th>
                <th class="col-date">提交时间</th>
                <th class="col-action">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="req in friendRequestStore.requests" :key="req.id">
                <td class="col-name">
                  <div class="flex-center">
                    <img :src="req.avatar || '/favicon.png'" class="mini-avatar" />
                    <div>
                      <div class="text-truncate" :title="req.name">{{ req.name }}</div>
                      <div class="url-col" :title="req.email">{{ req.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="col-desc" :title="req.desc">{{ req.desc }}</td>
                <td>
                  <span class="badge" :class="
                    req.status === 'approved' ? 'badge-done' :
                    req.status === 'rejected' ? '' : 'badge-todo'
                  ">
                    {{ req.status === 'pending' ? '⏳ 待审核' : req.status === 'approved' ? '✅ 已通过' : '❌ 已拒绝' }}
                  </span>
                </td>
                <td class="col-date">{{ req.submit_date }}</td>
                <td class="action-cell col-action" v-if="req.status === 'pending'">
                  <button @click="processRequest(req.id, 'approve')" class="icon-btn edit" title="通过">
                    <i class="fas fa-check"></i>
                  </button>
                  <button @click="processRequest(req.id, 'reject')" class="icon-btn del" title="拒绝">
                    <i class="fas fa-times"></i>
                  </button>
                </td>
                <td class="action-cell col-action" v-else>
                  <span class="badge" :title="req.message">-</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
import { useAnnouncementStore } from '@/views/stores/announcementStore'
import { useMomentStore } from '@/views/stores/momentStore'
import { useFriendRequestStore } from '@/views/stores/friendRequestStore'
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
const announcementStore = useAnnouncementStore()
const momentStore = useMomentStore()
const friendRequestStore = useFriendRequestStore()

// Tabs 配置
const tabs = [
  { key: 'articles', label: '文章管理' },
  { key: 'moments', label: '说说管理' },
  { key: 'announcements', label: '公告管理' },
  { key: 'gallery', label: '画廊管理' },
  { key: 'friends', label: '友链管理' },
  { key: 'friendRequests', label: '友链申请' },
  { key: 'sponsors', label: '投喂管理' },
  { key: 'plans', label: '计划管理' },
] as const
const currentTab = ref<(typeof tabs)[number]['key']>('articles')

// --- 数据加载 ---
onMounted(() => {
  refreshAllData()
})

const refreshAllData = () => {
  articleStore.fetchArticleIndex()
  friendStore.fetchFriends()
  artworkStore.fetchArtworks()
  activityStore.fetchPlans()
  sponsorStore.fetchSponsors()
  announcementStore.fetchAllAnnouncements()
  momentStore.fetchMoments()
  friendRequestStore.fetchRequests()
}

// --- 顶部按钮逻辑 ---
const createButtonText = computed(() => {
  switch (currentTab.value) {
    case 'moments':
      return '发表说说'
    case 'announcements':
      return '发布公告'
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
  if (currentTab.value === 'moments') return 'fa-feather'
  if (currentTab.value === 'announcements') return 'fa-bullhorn'
  if (currentTab.value === 'gallery') return 'fa-image'
  if (currentTab.value === 'plans') return 'fa-list-check'
  if (currentTab.value === 'sponsors') return 'fa-gift'
  return 'fa-pencil-alt'
})

const handleCreate = () => {
  if (currentTab.value === 'articles') {
    router.push({ name: 'EditorCreate' })
  } else if (currentTab.value === 'moments') {
    modalStore.openMomentModal()
  } else if (currentTab.value === 'announcements') {
    modalStore.openAnnouncementModal()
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
// 搜索与分页逻辑
// =========================================

// --- 1. 文章搜索与分页 ---
const articleSearchText = ref('')
const articlePage = ref(1)
// 使用后台专属配置
const articlePageSize = computed(() => settingsStore.pagination.adminArticles)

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

// --- 6. 说说搜索与分页 ---
const momentSearchText = ref('')
const momentPage = ref(1)
const momentPageSize = computed(() => 15)

const filteredMoments = computed(() => {
  const text = momentSearchText.value.toLowerCase()
  if (!text) return momentStore.moments
  return momentStore.moments.filter((m) => m.content.toLowerCase().includes(text))
})
const paginatedMoments = computed(() => {
  const start = (momentPage.value - 1) * momentPageSize.value
  const end = start + momentPageSize.value
  return filteredMoments.value.slice(start, end)
})
const momentPagination = computed(() => ({
  currentPage: momentPage.value,
  totalPages: Math.ceil(filteredMoments.value.length / momentPageSize.value) || 1,
  prevPage: () => {
    if (momentPage.value > 1) momentPage.value--
  },
  nextPage: () => {
    if (momentPage.value < momentPagination.value.totalPages) momentPage.value++
  },
}))
watch([momentSearchText, momentPageSize], () => {
  momentPage.value = 1
})

const moodEmojis: Record<string, string> = {
  happy: '😊',
  excited: '🎉',
  tired: '😴',
  sad: '😢',
  thinking: '🤔',
}
const getMoodEmoji = (mood: string) => moodEmojis[mood] || '😊'

// =========================================
// CRUD 操作逻辑
// =========================================

const deleteMoment = async (id: number) => {
  const isConfirmed = await confirm('将会永久消失！', '确定删除该说说吗OAO？')
  if (isConfirmed) {
    await momentStore.deleteMoment(id)
    notifyDeleteSuccess()
  }
}

const deleteAnnouncement = async (id: number) => {
  const isConfirmed = await confirm('将会被标记为不启用！', '确定删除该公告吗OAO？')
  if (isConfirmed) {
    await announcementStore.deleteAnnouncement(id)
    notifyDeleteSuccess()
  }
}

const processRequest = async (id: number, action: 'approve' | 'reject') => {
  const isConfirmed = await confirm(
    action === 'approve' ? '将会自动添加至友链列表！' : '友链申请将被拒绝！',
    `确定${action === 'approve' ? '通过' : '拒绝'}该申请吗OAO？`,
  )
  if (isConfirmed) {
    await friendRequestStore.processRequest(id, action)
    await friendStore.fetchFriends()
    notify({
      type: 'success',
      message: action === 'approve' ? '已通过并添加至友链！' : '已拒绝申请！',
    })
  }
}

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
    await articleStore.fetchArticleIndex()
    notifyDeleteSuccess()
  }
}

// --- 友链操作 ---
const deleteFriend = async (id: string) => {
  const isConfirmed = await confirm('将会永久消失！（真的很久！）', '确定删除该友链吗OAO？')

  if (isConfirmed) {
    await friendStore.deleteFriend(id)
    await friendStore.fetchFriends()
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
