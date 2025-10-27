import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type ChatStackParamList = {
  Chat: undefined;
  ChannelList: undefined;
  MessageHistory: { channelId: string };
  ChatSettings: undefined;
  ParentalControls: undefined;
};

const Stack = createStackNavigator<ChatStackParamList>();

export default function ChatStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Headers handled by drawer
        cardStyleInterpolator: ({ current, layouts }) => ({
          cardStyle: {
            transform: [
              {
                translateX: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [layouts.screen.width, 0],
                }),
              },
            ],
          },
        }),
      }}
    >
      <Stack.Screen
        name="Chat"
        component={LazyScreens.ChatScreen}
        options={{ title: 'Family Chat' }}
      />
      <Stack.Screen
        name="ChannelList"
        component={LazyScreens.ChannelListScreen}
        options={{ title: 'Channels' }}
      />
      <Stack.Screen
        name="MessageHistory"
        component={LazyScreens.MessageHistoryScreen}
        options={{ title: 'Message History' }}
      />
      <Stack.Screen
        name="ChatSettings"
        component={LazyScreens.ChatSettingsScreen}
        options={{ title: 'Chat Settings' }}
      />
      <Stack.Screen
        name="ParentalControls"
        component={LazyScreens.ParentalControlsScreen}
        options={{ title: 'Parental Controls' }}
      />
    </Stack.Navigator>
  );
}