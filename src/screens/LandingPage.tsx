import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TextInput,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { IslandToggle } from '../components/IslandToggle';
import { SearchSection } from '../components/SearchSection';
import { Header } from '../components/Header';
import { formatBudgetForDisplay } from '../utils/budgetUtils';
import { useTabBarBottomSpacing } from '../utils/safeAreaUtils';
import { apiService } from '../services/apiService';
import { formatDateWithFallback } from '../utils/dateUtils';
import { useIsTablet, getGridColumns, getCategoryGridColumns, getHorizontalPadding } from '../utils/responsiveUtils';

const { width } = Dimensions.get('window');

interface PromoBanner {
  id: string;
  tag: string;
  title: string;
  image: string;
  backgroundColor: string;
  actionUrl?: string | null;
  enabled: boolean;
  order: number;
}

// Utility function to decode HTML entities
const decodeHtmlEntities = (text: string): string => {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
};

interface LandingPageProps {
  navigation: any;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigation }) => {
  const { selectedIsland, services, jobs, categories, loading } = useApp();
  const bottomSpacing = useTabBarBottomSpacing();
  const [promoBanners, setPromoBanners] = useState<PromoBanner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(true);
  const { isTablet, isLargeTablet, width: screenWidth } = useIsTablet();
  const gridColumns = getGridColumns(screenWidth);
  const categoryColumns = getCategoryGridColumns(screenWidth);
  const horizontalPadding = getHorizontalPadding(screenWidth);

  const filteredServices = services.filter(service => {
    if (selectedIsland === 'both') return true;
    return service.location === selectedIsland || service.location === 'both';
  });

  const filteredJobs = jobs.filter(job => {
    if (selectedIsland === 'both') return true;
    return job.location === selectedIsland || job.location === 'both';
  });

  const recentJobs = filteredJobs.slice(0, 3);
  const offeredServices = filteredServices.slice(0, 3);

  const serviceCategories = categories.slice(0, 6);

  useEffect(() => {
    loadPromoBanners();
  }, []);

  const loadPromoBanners = async () => {
    try {
      setBannersLoading(true);
      const banners = await apiService.getPromoBanners();
      // Filter only enabled banners and sort by order
      const enabledBanners = banners
        .filter((banner: PromoBanner) => banner.enabled !== false)
        .sort((a: PromoBanner, b: PromoBanner) => (a.order || 0) - (b.order || 0));
      setPromoBanners(enabledBanners);
    } catch (error) {
      console.error('Failed to load promo banners:', error);
    } finally {
      setBannersLoading(false);
    }
  };

  const handleBannerPress = (banner: PromoBanner) => {
    if (banner.actionUrl) {
      // Navigate to action URL or handle banner click
      // You can customize this based on your needs
      console.log('Banner clicked:', banner.actionUrl);
    }
  };
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
      {/* Header with User Greeting */}
      <Header navigation={navigation} />

      {/* Island Toggle */}
      <IslandToggle />

      {/* Search Section */}
      <SearchSection navigation={navigation} />

      {/* Service Categories */}
      {serviceCategories.length > 0 && (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {isTablet ? (
          <View style={[styles.categoriesGrid, { 
            flexDirection: 'row', 
            flexWrap: 'wrap',
            justifyContent: 'flex-start',
            gap: 16,
          }]}>
            {serviceCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[styles.categoryCard, {
                  width: `${100 / categoryColumns}%`,
                  minWidth: 140,
                  maxWidth: 180,
                }]}
                onPress={() => navigation.navigate('CategoryDetails', { 
                  categoryId: category.id,
                  categoryName: category.name 
                })}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons name="briefcase-outline" size={24} color="#2E7D32" />
                </View>
                <Text style={styles.categoryName}>{decodeHtmlEntities(String(category.name || ''))}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {serviceCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onPress={() => navigation.navigate('CategoryDetails', { 
                  categoryId: category.id,
                  categoryName: category.name 
                })}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons name="briefcase-outline" size={24} color="#2E7D32" />
                </View>
                <Text style={styles.categoryName}>{decodeHtmlEntities(String(category.name || ''))}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        </View>
      )}

      {/* Promotional Banners */}
      {promoBanners.length > 0 && !bannersLoading && (
        <View style={styles.section}>
          {isTablet ? (
            <View style={[styles.bannersGrid, {
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 16,
            }]}>
              {promoBanners.map((banner, index) => (
                <TouchableOpacity
                  key={banner.id || index}
                  style={[
                    styles.promoBanner,
                    { 
                      backgroundColor: banner.backgroundColor || '#FFE066',
                      flex: isLargeTablet ? 1 : 1,
                      minWidth: isLargeTablet ? 300 : 280,
                      maxWidth: isLargeTablet ? '48%' : '100%',
                    }
                  ]}
                  onPress={() => handleBannerPress(banner)}
                >
                  <View style={styles.promoContent}>
                    <Text style={styles.promoTag}>{banner.tag}</Text>
                    <Text style={styles.promoTitle}>{banner.title}</Text>
                    <TouchableOpacity style={styles.bookButton}>
                      <Text style={styles.bookButtonText}>Book</Text>
                    </TouchableOpacity>
                  </View>
                  {banner.image && (
                    <Image 
                      source={{ uri: banner.image }} 
                      style={styles.promoImage} 
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bannersScroll}>
              {promoBanners.map((banner, index) => (
                <TouchableOpacity
                  key={banner.id || index}
                  style={[
                    styles.promoBanner,
                    { backgroundColor: banner.backgroundColor || '#FFE066' }
                  ]}
                  onPress={() => handleBannerPress(banner)}
                >
                  <View style={styles.promoContent}>
                    <Text style={styles.promoTag}>{banner.tag}</Text>
                    <Text style={styles.promoTitle}>{banner.title}</Text>
                    <TouchableOpacity style={styles.bookButton}>
                      <Text style={styles.bookButtonText}>Book</Text>
                    </TouchableOpacity>
                  </View>
                  {banner.image && (
                    <Image 
                      source={{ uri: banner.image }} 
                      style={styles.promoImage} 
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {/* Recent Job Requests */}
      {recentJobs.length > 0 && (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Job Requests</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Jobs')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {isTablet ? (
          <View style={[styles.jobsGrid, {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 16,
          }]}>
            {recentJobs.map((job) => (
              <TouchableOpacity
                key={job.id}
                style={[styles.jobCard, {
                  width: `${100 / gridColumns}%`,
                  minWidth: 280,
                  maxWidth: isLargeTablet ? '32%' : '48%',
                }]}
                onPress={() => navigation.navigate('JobDetails', { 
                  jobId: job.id,
                  jobTitle: job.title 
                })}
              >
                <View style={styles.jobContent}>
                  <Text style={styles.jobTitle} numberOfLines={2}>{decodeHtmlEntities(String(job.title || ''))}</Text>
                  <Text style={styles.jobDescription} numberOfLines={2}>{decodeHtmlEntities(String(job.description || ''))}</Text>
                  <View style={styles.jobMeta}>
                    <View style={styles.jobBudget}>
                      <Ionicons name="cash-outline" size={16} color="#2E7D32" />
                      <Text style={styles.budgetText}>{formatBudgetForDisplay((job as any).budget)}</Text>
                    </View>
                    <View style={styles.jobLocation}>
                      <Ionicons name="location-outline" size={14} color="#666" />
                      <Text style={styles.locationText}>
                        {job.location === 'both' ? 'Both Islands' : 
                         job.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.jobFooter}>
                    <Text style={styles.jobDate}>
                      {formatDateWithFallback((job as any).created_at)}
                    </Text>
                    <View style={styles.applicationsBadge}>
                      <Text style={styles.applicationsText}>{(job as any).applications_count} applications</Text>
                    </View>
                  </View>
                </View>
                {job.images && job.images.length > 0 && (
                  <Image source={{ uri: job.images[0] }} style={styles.jobImage} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <>
            {recentJobs.map((job) => (
              <TouchableOpacity
                key={job.id}
                style={styles.jobCard}
                onPress={() => navigation.navigate('JobDetails', { 
                  jobId: job.id,
                  jobTitle: job.title 
                })}
              >
                <View style={styles.jobContent}>
                  <Text style={styles.jobTitle} numberOfLines={2}>{decodeHtmlEntities(String(job.title || ''))}</Text>
                  <Text style={styles.jobDescription} numberOfLines={2}>{decodeHtmlEntities(String(job.description || ''))}</Text>
                  <View style={styles.jobMeta}>
                    <View style={styles.jobBudget}>
                      <Ionicons name="cash-outline" size={16} color="#2E7D32" />
                      <Text style={styles.budgetText}>{formatBudgetForDisplay((job as any).budget)}</Text>
                    </View>
                    <View style={styles.jobLocation}>
                      <Ionicons name="location-outline" size={14} color="#666" />
                      <Text style={styles.locationText}>
                        {job.location === 'both' ? 'Both Islands' : 
                         job.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.jobFooter}>
                    <Text style={styles.jobDate}>
                      {formatDateWithFallback((job as any).created_at)}
                    </Text>
                    <View style={styles.applicationsBadge}>
                      <Text style={styles.applicationsText}>{(job as any).applications_count} applications</Text>
                    </View>
                  </View>
                </View>
                {job.images && job.images.length > 0 && (
                  <Image source={{ uri: job.images[0] }} style={styles.jobImage} />
                )}
              </TouchableOpacity>
            ))}
          </>
        )}
        </View>
      )}

      {/* Offered Services */}
      {offeredServices.length > 0 && (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Offered Services</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Services')}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>
        {isTablet ? (
          <View style={[styles.servicesGrid, {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 16,
          }]}>
            {offeredServices.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={[styles.serviceCard, {
                  width: `${100 / gridColumns}%`,
                  minWidth: 280,
                  maxWidth: isLargeTablet ? '32%' : '48%',
                }]}
                onPress={() => navigation.navigate('ServiceDetails', { 
                  serviceId: service.id,
                  serviceTitle: service.title 
                })}
              >
                <View style={styles.serviceContent}>
                  <Text style={styles.serviceTitle} numberOfLines={2}>{decodeHtmlEntities(service.title)}</Text>
                  <Text style={styles.serviceDescription} numberOfLines={2}>{decodeHtmlEntities(service.description)}</Text>
                  <View style={styles.serviceMeta}>
                    <View style={styles.servicePrice}>
                      <Ionicons name="cash-outline" size={16} color="#2E7D32" />
                      <Text style={styles.priceText}>
                        {typeof (service as any).price === 'number' || !isNaN(parseFloat((service as any).price))
                          ? `$${(service as any).price}`
                          : (service as any).price
                        }
                        {(service as any).price_type === 'hourly' ? '/hour' : ''}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.serviceFooter}>
                    <Text style={styles.providerName}>by {service.provider.name}</Text>
                    <View style={styles.locationBadge}>
                      <Text style={styles.locationBadgeText}>
                        {service.location === 'both' ? 'Both Islands' : 
                         service.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                      </Text>
                    </View>
                  </View>
                </View>
                {service.images && service.images.length > 0 && (
                  <Image source={{ uri: service.images[0] }} style={styles.serviceImage} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <>
            {offeredServices.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                onPress={() => navigation.navigate('ServiceDetails', { 
                  serviceId: service.id,
                  serviceTitle: service.title 
                })}
              >
                <View style={styles.serviceContent}>
                  <Text style={styles.serviceTitle} numberOfLines={2}>{decodeHtmlEntities(service.title)}</Text>
                  <Text style={styles.serviceDescription} numberOfLines={2}>{decodeHtmlEntities(service.description)}</Text>
                  <View style={styles.serviceMeta}>
                    <View style={styles.servicePrice}>
                      <Ionicons name="cash-outline" size={16} color="#2E7D32" />
                      <Text style={styles.priceText}>
                        {typeof (service as any).price === 'number' || !isNaN(parseFloat((service as any).price))
                          ? `$${(service as any).price}`
                          : (service as any).price
                        }
                        {(service as any).price_type === 'hourly' ? '/hour' : ''}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.serviceFooter}>
                    <Text style={styles.providerName}>by {service.provider.name}</Text>
                    <View style={styles.locationBadge}>
                      <Text style={styles.locationBadgeText}>
                        {service.location === 'both' ? 'Both Islands' : 
                         service.location === 'st_kitts' ? 'St. Kitts' : 'Nevis'}
                      </Text>
                    </View>
                  </View>
                </View>
                {service.images && service.images.length > 0 && (
                  <Image source={{ uri: service.images[0] }} style={styles.serviceImage} />
                )}
              </TouchableOpacity>
            ))}
          </>
        )}
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('PostJob')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="add-circle-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionTitle}>Post a Job</Text>
            <Text style={styles.actionSubtitle}>Get help with tasks</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateService')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="briefcase-outline" size={24} color="#FF6B35" />
            </View>
            <Text style={styles.actionTitle}>Offer Services</Text>
            <Text style={styles.actionSubtitle}>Earn money</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Spacing for Tab Bar */}
        <View style={[styles.bottomSpacing, { height: bottomSpacing }]} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  categoriesGrid: {
    // Grid layout for tablets
  },
  bannersGrid: {
    // Grid layout for promo banners on tablets
  },
  jobsGrid: {
    // Grid layout for jobs on tablets
  },
  servicesGrid: {
    // Grid layout for services on tablets
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '500',
  },
  categoriesScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 20,
    width: 80,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  bannersScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  promoBanner: {
    width: width * 0.8,
    height: 140,
    backgroundColor: '#FFE066',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginRight: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  promoBannerSecondary: {
    width: width * 0.8,
    height: 140,
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginRight: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  promoContent: {
    flex: 1,
    zIndex: 2,
    marginRight: 120, // Add margin to prevent text overlap with image
  },
  promoTag: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
    marginBottom: 8,
  },
  promoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
    lineHeight: 20,
  },
  bookButton: {
    backgroundColor: '#333',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  promoImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    position: 'absolute',
    right: 20,
    zIndex: 1,
  },
  // Job Cards
  jobCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  jobContent: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  jobMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  jobBudget: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
    marginLeft: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  jobLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobDate: {
    fontSize: 12,
    color: '#999',
  },
  applicationsBadge: {
    backgroundColor: '#f0f8f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  applicationsText: {
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '500',
  },
  jobImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },

  // Service Cards
  serviceCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  serviceContent: {
    flex: 1,
    marginRight: 12,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  serviceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  servicePrice: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
    marginLeft: 4,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  providerName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  locationBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  locationBadgeText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  serviceImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: (width - 60) / 2,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff5f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    fontWeight: '400',
  },
  bottomSpacing: {
    // Height is set dynamically based on safe area insets
  },
});
