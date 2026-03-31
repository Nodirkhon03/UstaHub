import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../hooks/useAuth';
import { ChatListScreen } from '../screens/ChatListScreen';
import { ChatRoomScreen } from '../screens/ChatRoomScreen';
import { CustomerDashboardScreen } from '../screens/CustomerDashboardScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { JobDetailsScreen } from '../screens/JobDetailsScreen';
import { JobsFeedScreen } from '../screens/JobsFeedScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MyWorkScreen } from '../screens/MyWorkScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { PostJobScreen } from '../screens/PostJobScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProviderDashboardScreen } from '../screens/ProviderDashboardScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { theme } from '../styles/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AuthFlow() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding">
        {({ navigation }) => (
          <OnboardingScreen
            goToLogin={() => navigation.navigate('Login')}
            goToRegister={() => navigation.navigate('Register')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Login">
        {({ navigation }) => <LoginScreen goToRegister={() => navigation.navigate('Register')} />}
      </Stack.Screen>
      <Stack.Screen name="Register">
        {({ navigation }) => <RegisterScreen goToLogin={() => navigation.navigate('Login')} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { uiRoleMode, user } = useAuth();
  const providerMode = uiRoleMode === 'provider' && user?.role === 'PROVIDER';

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerShadowVisible: false,
        headerTitleStyle: { color: theme.colors.dark, fontWeight: '700' },
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      {providerMode ? (
        <>
          <Tab.Screen name="Dashboard">
            {({ navigation }) => <ProviderDashboardScreen openJob={(jobId) => navigation.navigate('JobDetails', { jobId })} />}
          </Tab.Screen>
          <Tab.Screen name="Jobs">
            {({ navigation }) => <JobsFeedScreen openJob={(jobId) => navigation.navigate('JobDetails', { jobId })} />}
          </Tab.Screen>
          <Tab.Screen name="My Work">
            {({ navigation }) => <MyWorkScreen openJob={(jobId) => navigation.navigate('JobDetails', { jobId })} />}
          </Tab.Screen>
        </>
      ) : (
        <>
          <Tab.Screen name="Home">
            {({ navigation }) => (
              <HomeScreen
                openDashboard={() => navigation.navigate('CustomerDashboard')}
                openJobs={() => navigation.navigate('Jobs')}
                openPostJob={() => navigation.navigate('Post Job')}
              />
            )}
          </Tab.Screen>
          <Tab.Screen name="Jobs">
            {({ navigation }) => <JobsFeedScreen openJob={(jobId) => navigation.navigate('JobDetails', { jobId })} />}
          </Tab.Screen>
          <Tab.Screen
            component={PostJobScreen}
            name="Post Job"
            options={{
              tabBarButton: ({ onPress, accessibilityState }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={accessibilityState}
                  onPress={onPress}
                  style={styles.fabButton}
                >
                  <Text style={styles.fabPlus}>+</Text>
                  <Text style={styles.fabLabel}>Post Job</Text>
                </Pressable>
              ),
            }}
          />
        </>
      )}
      <Tab.Screen name="Chats">
        {({ navigation }) => <ChatListScreen openChat={(jobId) => navigation.navigate('ChatRoom', { jobId })} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AppFlow() {
  return (
    <Stack.Navigator>
      <Stack.Screen component={MainTabs} name="Tabs" options={{ headerShown: false }} />
      <Stack.Screen name="JobDetails">
        {({ route }) => {
          const params = route.params as { jobId?: string } | undefined;
          return <JobDetailsScreen jobId={params?.jobId ?? ''} />;
        }}
      </Stack.Screen>
      <Stack.Screen name="ChatRoom">
        {({ route }) => {
          const params = route.params as { jobId?: string } | undefined;
          return <ChatRoomScreen jobId={params?.jobId ?? ''} />;
        }}
      </Stack.Screen>
      <Stack.Screen component={NotificationsScreen} name="Notifications" />
      <Stack.Screen name="CustomerDashboard">
        {({ navigation }) => (
          <CustomerDashboardScreen
            goToJobs={() => navigation.navigate('Tabs', { screen: 'Jobs' })}
            goToPostJob={() => navigation.navigate('Tabs', { screen: 'Post Job' })}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator color={theme.colors.accent} />
        <Text>Loading session...</Text>
      </View>
    );
  }

  return <NavigationContainer>{isAuthenticated ? <AppFlow /> : <AuthFlow />}</NavigationContainer>;
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: theme.colors.card,
    borderTopWidth: 0,
    height: 82,
    paddingBottom: 12,
    paddingTop: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 18,
    elevation: 10,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  fabButton: {
    marginTop: -26,
    alignItems: 'center',
    justifyContent: 'center',
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: theme.colors.accent,
    ...theme.shadow.card,
  },
  fabPlus: {
    color: '#fff',
    fontSize: 30,
    lineHeight: 32,
    fontWeight: '400',
  },
  fabLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
});
