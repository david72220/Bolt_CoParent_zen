import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Book, Video, Heart, Lock } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';

interface Resource {
  id: string;
  title: string;
  type: 'article' | 'video' | 'meditation';
  duration?: string;
  description: string;
  premium?: boolean;
}

export default function ResourcesScreen() {
  const { isPremium } = useApp();

  const resources: Resource[] = [
    {
      id: '1',
      title: 'Introduction to Non-Violent Communication',
      type: 'article',
      description: 'Learn the basics of expressing your needs without conflict',
    },
    {
      id: '2',
      title: 'Managing Co-Parenting Stress',
      type: 'video',
      duration: '12 min',
      description: 'Practical techniques for staying calm during difficult moments',
    },
    {
      id: '3',
      title: 'Active Listening with Your Co-Parent',
      type: 'article',
      description: 'How to truly hear and understand the other parent perspective',
    },
    {
      id: '4',
      title: 'Guided Meditation: Inner Peace',
      type: 'meditation',
      duration: '10 min',
      description: 'A calming meditation to help you find balance',
      premium: true,
    },
    {
      id: '5',
      title: 'Setting Healthy Boundaries',
      type: 'video',
      duration: '15 min',
      description: 'Learn to protect your emotional wellbeing while co-parenting',
      premium: true,
    },
    {
      id: '6',
      title: 'Children Meditation: Calm & Focus',
      type: 'meditation',
      duration: '8 min',
      description: 'A meditation session designed for children (parental lock required)',
      premium: true,
    },
  ];

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'article':
        return <Book size={24} color={Colors.primary} />;
      case 'video':
        return <Video size={24} color={Colors.primary} />;
      case 'meditation':
        return <Heart size={24} color={Colors.primary} />;
      default:
        return <Book size={24} color={Colors.primary} />;
    }
  };

  const handleResourcePress = (resource: Resource) => {
    if (resource.premium && !isPremium) {
      console.log('Premium required');
      return;
    }
    console.log('Opening resource:', resource.title);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Resources & Wellness</Text>
        <Text style={styles.headerSubtitle}>Learn and grow together</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>🌱 Your Wellness Journey</Text>
          <Text style={styles.infoText}>
            Explore articles, videos, and meditation exercises designed to help you navigate co-parenting with peace and confidence.
          </Text>
        </View>

        {resources.map((resource) => {
          const isLocked = resource.premium && !isPremium;

          return (
            <TouchableOpacity
              key={resource.id}
              style={[styles.resourceCard, isLocked && styles.resourceCardLocked]}
              onPress={() => handleResourcePress(resource)}
              disabled={isLocked}
            >
              <View style={styles.resourceIcon}>
                {getResourceIcon(resource.type)}
              </View>

              <View style={styles.resourceContent}>
                <View style={styles.resourceHeader}>
                  <Text style={styles.resourceTitle}>{resource.title}</Text>
                  {resource.premium && (
                    <View style={styles.premiumBadge}>
                      {isLocked ? (
                        <Lock size={14} color={Colors.premium} />
                      ) : (
                        <Text style={styles.premiumText}>PRO</Text>
                      )}
                    </View>
                  )}
                </View>

                {resource.duration && (
                  <Text style={styles.resourceDuration}>{resource.duration}</Text>
                )}

                <Text style={styles.resourceDescription}>{resource.description}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {!isPremium && (
          <View style={styles.upgradeCard}>
            <Text style={styles.upgradeTitle}>🌟 Unlock All Resources</Text>
            <Text style={styles.upgradeText}>
              Get access to premium meditations, exclusive videos, and advanced communication tools with CoParent Zen Premium.
            </Text>
            <TouchableOpacity style={styles.upgradeButton}>
              <Text style={styles.upgradeButtonText}>Upgrade to Premium</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.white,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  infoCard: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  resourceCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
  },
  resourceCardLocked: {
    opacity: 0.6,
  },
  resourceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resourceContent: {
    flex: 1,
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    flex: 1,
    marginRight: 8,
  },
  premiumBadge: {
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.premium,
  },
  premiumText: {
    color: Colors.premium,
    fontSize: 10,
    fontWeight: 'bold',
  },
  resourceDuration: {
    fontSize: 12,
    color: Colors.primary,
    marginBottom: 6,
    fontWeight: '600',
  },
  resourceDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  upgradeCard: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
    marginBottom: 20,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 8,
  },
  upgradeText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: 16,
  },
  upgradeButton: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  upgradeButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
