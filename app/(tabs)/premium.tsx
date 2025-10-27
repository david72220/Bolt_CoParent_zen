import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Check, Crown, Sparkles, MessageCircle, TrendingUp } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';

export default function PremiumScreen() {
  const { isPremium, setPremium } = useApp();

  const features = [
    {
      icon: <MessageCircle size={24} color={Colors.premium} />,
      title: 'Unlimited AI Reformulations',
      description: 'Transform unlimited messages with our peaceful communication AI',
    },
    {
      icon: <TrendingUp size={24} color={Colors.premium} />,
      title: 'Advanced Analytics',
      description: 'Track communication patterns and improve over time',
    },
    {
      icon: <Sparkles size={24} color={Colors.premium} />,
      title: 'Premium Resources',
      description: 'Access exclusive meditations, videos, and expert content',
    },
    {
      icon: <Check size={24} color={Colors.premium} />,
      title: 'Priority Support',
      description: 'Get help when you need it with dedicated support',
    },
  ];

  const handleSubscribe = async () => {
    await setPremium(true);
    console.log('Subscription activated');
  };

  const handleManageSubscription = () => {
    console.log('Manage subscription');
  };

  if (isPremium) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Crown size={32} color={Colors.premium} />
          <Text style={styles.headerTitle}>Premium Active</Text>
          <Text style={styles.headerSubtitle}>You have access to all premium features</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.activeCard}>
            <View style={styles.activeHeader}>
              <View>
                <Text style={styles.activeTitle}>CoParent Zen Premium</Text>
                <Text style={styles.activeSubtitle}>Monthly Subscription</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>ACTIVE</Text>
              </View>
            </View>

            <View style={styles.activeFeatures}>
              <Text style={styles.activeFeaturesTitle}>Your Premium Benefits:</Text>
              {features.map((feature, index) => (
                <View key={index} style={styles.activeFeatureItem}>
                  <Check size={20} color={Colors.success} />
                  <Text style={styles.activeFeatureText}>{feature.title}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.manageButton} onPress={handleManageSubscription}>
              <Text style={styles.manageButtonText}>Manage Subscription</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.supportCard}>
            <Text style={styles.supportTitle}>Thank you for supporting CoParent Zen!</Text>
            <Text style={styles.supportText}>
              Your subscription helps us continue developing features that make co-parenting easier and more peaceful for families everywhere.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Crown size={48} color={Colors.premium} />
        <Text style={styles.headerTitle}>CoParent Zen Premium</Text>
        <Text style={styles.headerSubtitle}>Unlock the full potential of peaceful co-parenting</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.pricingCard}>
          <View style={styles.pricingHeader}>
            <Text style={styles.pricingAmount}>$9.99</Text>
            <Text style={styles.pricingPeriod}>/month</Text>
          </View>
          <Text style={styles.pricingSubtext}>Cancel anytime</Text>
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>Premium Features</Text>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureCard}>
              <View style={styles.featureIcon}>{feature.icon}</View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>Why Upgrade?</Text>
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Check size={20} color={Colors.success} />
              <Text style={styles.benefitText}>Save time with unlimited AI assistance</Text>
            </View>
            <View style={styles.benefitItem}>
              <Check size={20} color={Colors.success} />
              <Text style={styles.benefitText}>Reduce conflict with better communication</Text>
            </View>
            <View style={styles.benefitItem}>
              <Check size={20} color={Colors.success} />
              <Text style={styles.benefitText}>Support your children emotional wellbeing</Text>
            </View>
            <View style={styles.benefitItem}>
              <Check size={20} color={Colors.success} />
              <Text style={styles.benefitText}>Access expert resources and guidance</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.subscribeButton} onPress={handleSubscribe}>
          <Crown size={24} color={Colors.white} />
          <Text style={styles.subscribeButtonText}>Start Premium Trial</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          7-day free trial, then $9.99/month. Cancel anytime from your account settings.
        </Text>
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginTop: 12,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  pricingCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: Colors.premium,
  },
  pricingHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  pricingAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  pricingPeriod: {
    fontSize: 20,
    color: Colors.text.secondary,
    marginLeft: 4,
  },
  pricingSubtext: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  featuresSection: {
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF9E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  benefitsCard: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  benefitsList: {
    gap: 10,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitText: {
    fontSize: 14,
    color: Colors.text.secondary,
    flex: 1,
  },
  subscribeButton: {
    backgroundColor: Colors.premium,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
  },
  subscribeButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  disclaimer: {
    fontSize: 12,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  activeCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  activeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  activeSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  activeBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  activeBadgeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeFeatures: {
    marginBottom: 20,
  },
  activeFeaturesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  activeFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  activeFeatureText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  manageButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  manageButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  supportCard: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  supportText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
});
