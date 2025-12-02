import * as Haptics from 'expo-haptics';
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Dialog, FAB, Portal, SegmentedButtons, Text, TextInput, useTheme } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebaseConfig';

export default function DebtsScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [debts, setDebts] = useState<any[]>([]);
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('owed_to_me'); // 'owed_to_me' (I lend) or 'i_owe' (I borrow)
  const [submitting, setSubmitting] = useState(false);

  const showDialog = () => {
    Haptics.selectionAsync();
    setVisible(true);
  };
  
  const hideDialog = () => {
    setVisible(false);
    setName('');
    setAmount('');
    setType('owed_to_me');
  };

  const fetchData = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'debts'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const fetchedDebts: any[] = [];
      querySnapshot.forEach((doc) => {
        fetchedDebts.push({ id: doc.id, ...doc.data() });
      });
      setDebts(fetchedDebts);
    } catch (error) {
      console.error("Error fetching debts: ", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const onRefresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    fetchData();
  };

  const handleAddDebt = async () => {
    if (!name || !amount || !user) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'debts'), {
        userId: user.uid,
        name,
        amount: parseFloat(amount),
        type,
        createdAt: new Date().toISOString(),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      hideDialog();
      fetchData();
    } catch (error) {
      console.error("Error adding debt: ", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDebt = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'debts', id));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      fetchData();
    } catch (error) {
      console.error("Error deleting debt: ", error);
    }
  };

  const totalOwedToMe = debts
    .filter(d => d.type === 'owed_to_me')
    .reduce((sum, d) => sum + d.amount, 0);

  const totalIOwe = debts
    .filter(d => d.type === 'i_owe')
    .reduce((sum, d) => sum + d.amount, 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <Text variant="headlineMedium" style={{ fontWeight: 'bold' }}>Debts</Text>
          <Text variant="bodyLarge" style={{ color: theme.colors.secondary }}>Track who owes you and who you owe.</Text>
        </View>

        <View style={styles.summaryContainer}>
          <Card style={[styles.summaryCard, { backgroundColor: '#1e1e1e' }]}>
            <Card.Content>
              <Text variant="labelMedium" style={{ color: '#a5d6a7' }}>Owed to you</Text>
              <Text variant="headlineSmall" style={{ color: 'white', fontWeight: 'bold' }}>
                ₹{totalOwedToMe.toFixed(2)}
              </Text>
            </Card.Content>
          </Card>
          <Card style={[styles.summaryCard, { backgroundColor: '#1e1e1e' }]}>
            <Card.Content>
              <Text variant="labelMedium" style={{ color: '#ef9a9a' }}>You owe</Text>
              <Text variant="headlineSmall" style={{ color: 'white', fontWeight: 'bold' }}>
                ₹{totalIOwe.toFixed(2)}
              </Text>
            </Card.Content>
          </Card>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.listContainer}>
            {debts.length === 0 ? (
              <Text style={{ textAlign: 'center', marginTop: 40, opacity: 0.6 }}>No debts recorded yet.</Text>
            ) : (
              debts.map((debt) => (
                <Card key={debt.id} style={styles.debtCard}>
                  <Card.Content style={styles.debtCardContent}>
                    <View style={{ flex: 1 }}>
                      <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{debt.name}</Text>
                      <Text variant="bodySmall" style={{ color: debt.type === 'owed_to_me' ? '#a5d6a7' : '#ef9a9a' }}>
                        {debt.type === 'owed_to_me' ? 'Owes you' : 'You owe'}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text variant="titleLarge" style={{ fontWeight: 'bold', color: debt.type === 'owed_to_me' ? '#4caf50' : '#f44336' }}>
                        ₹{debt.amount.toFixed(2)}
                      </Text>
                      <Button compact onPress={() => handleDeleteDebt(debt.id)}>Clear</Button>
                    </View>
                  </Card.Content>
                </Card>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
        label="Add Debt"
        onPress={showDialog}
      />

      <Portal>
        <Dialog visible={visible} onDismiss={hideDialog}>
          <Dialog.Title>Add New Debt</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Person Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
              mode="outlined"
            />
            <TextInput
              label="Amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              left={<TextInput.Affix text="₹" />}
            />
            <SegmentedButtons
              value={type}
              onValueChange={setType}
              buttons={[
                { value: 'owed_to_me', label: 'Owes Me' },
                { value: 'i_owe', label: 'I Owe' },
              ]}
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={hideDialog}>Cancel</Button>
            <Button onPress={handleAddDebt} loading={submitting} disabled={!name || !amount || submitting}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 80,
  },
  header: {
    marginTop: 40,
    marginBottom: 24,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
  },
  listContainer: {
    gap: 12,
  },
  debtCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
  },
  debtCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  input: {
    marginBottom: 12,
  },
});
