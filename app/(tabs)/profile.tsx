import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Divider, List, Switch, Text, useTheme } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const theme = useTheme();
  const { signOut, user } = useAuth();
  const [isDarkTheme, setIsDarkTheme] = React.useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  const onToggleTheme = () => setIsDarkTheme(!isDarkTheme);
  const onToggleNotifications = () => setNotificationsEnabled(!notificationsEnabled);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Avatar.Text size={80} label={user?.email?.substring(0, 2).toUpperCase() || 'US'} style={{ backgroundColor: theme.colors.primary }} />
          <Text variant="headlineSmall" style={{ marginTop: 16, fontWeight: 'bold' }}>
            {user?.email?.split('@')[0]}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.secondary }}>
            {user?.email}
          </Text>
          <View style={styles.badgeContainer}>
             <Text variant="labelSmall" style={{ color: theme.colors.onPrimaryContainer, backgroundColor: theme.colors.primaryContainer, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 }}>
               Pro Member
             </Text>
          </View>
        </View>

        <List.Section>
          <List.Subheader>Account Settings</List.Subheader>
          <List.Item
            title="Edit Profile"
            left={props => <List.Icon {...props} icon="account-edit" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {}}
          />
          <List.Item
            title="Change Password"
            left={props => <List.Icon {...props} icon="lock-reset" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {}}
          />
          <List.Item
            title="Privacy & Security"
            left={props => <List.Icon {...props} icon="shield-account" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {}}
          />
        </List.Section>

        <Divider />

        <List.Section>
          <List.Subheader>Preferences</List.Subheader>
          <List.Item
            title="Dark Mode"
            left={props => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => <Switch value={isDarkTheme} onValueChange={onToggleTheme} />}
          />
          <List.Item
            title="Notifications"
            left={props => <List.Icon {...props} icon="bell" />}
            right={() => <Switch value={notificationsEnabled} onValueChange={onToggleNotifications} />}
          />
          <List.Item
            title="Language"
            description="English (US)"
            left={props => <List.Icon {...props} icon="translate" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {}}
          />
        </List.Section>

        <Divider />

        <List.Section>
          <List.Subheader>Support</List.Subheader>
          <List.Item
            title="Help Center"
            left={props => <List.Icon {...props} icon="help-circle" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {}}
          />
          <List.Item
            title="Terms of Service"
            left={props => <List.Icon {...props} icon="file-document" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {}}
          />
        </List.Section>

        <View style={styles.footer}>
          <Button mode="outlined" onPress={() => signOut()} icon="logout" style={styles.logoutButton}>
            Sign Out
          </Button>
          <Text variant="bodySmall" style={{ marginTop: 16, color: theme.colors.secondary, textAlign: 'center' }}>
            Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  badgeContainer: {
    marginTop: 8,
  },
  footer: {
    padding: 16,
    marginTop: 20,
  },
  logoutButton: {
    borderColor: '#ef9a9a',
    borderWidth: 1,
  },
});
