import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getPoetRecommend, getFactionRecommend, getDynastyRecommend, type IPoet,type IFaction,type IDynasty } from '@/api/recommend'

// 定义推荐类型枚举
export enum RecommendType {
  POET = 'poet',
  FACTION = 'faction',
  DYNASTY = 'dynasty'
}

// 定义store
export const useRecommendStore = defineStore('recommend', () => {
  const type = ref<RecommendType>(RecommendType.POET)
  const poets = ref<IPoet[]>([])
  const factions = ref<IFaction[]>([])
  const dynasties = ref<IDynasty[]>([])
  const loading = ref(false)
  const error = ref('')

  // 设置推荐类型
  function setRecommendType(newType: RecommendType) {
    type.value = newType;
    fetchRecommendData();
  }
  // 获取推荐数据
  async function fetchRecommendData() {
    loading.value = true;
    error.value = '';

    try {
      switch (type.value) {
        case RecommendType.POET:
          const poetData = await getPoetRecommend();
          poets.value = poetData;
          break;

        case RecommendType.FACTION:
          const factionData = await getFactionRecommend();
          factions.value = factionData;
          break;

        case RecommendType.DYNASTY:
          const dynastyData = await getDynastyRecommend();
          dynasties.value = dynastyData;
          break;

        default:
          throw new Error('未知的推荐类型');
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '网络请求失败，请重试';
      console.error('获取推荐数据失败:', err);
    } finally {
      loading.value = false;
    }
  }

  return { type, poets, factions, dynasties, loading, error, setRecommendType, fetchRecommendData }
});