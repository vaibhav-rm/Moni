import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { collection, doc, getDoc, getDocs, limit, orderBy, query, setDoc, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { ActivityIndicator, Button, Card, Dialog, FAB, IconButton, List, Portal, ProgressBar, Text, TextInput, useTheme } from 'react-native-paper';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebaseConfig';

const screenWidth = Dimensions.get('window').width;

export default function Dashboard() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [chartData, setChartData] = useState<any[]>([]);
  
  // Budget State
  const [budget, setBudget] = useState(0);
  const [budgetDialogVisible, setBudgetDialogVisible] = useState(false);
  const [newBudget, setNewBudget] = useState('');

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    try {
      // Fetch Transactions
      const qTx = query(
        collection(db, 'transactions'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc'),
        limit(10)
      );
      const txSnapshot = await getDocs(qTx);
      const txs: any[] = [];
      let totalIncome = 0;
      let totalExpense = 0;
      const cData: any[] = [];

      txSnapshot.forEach((doc) => {
        const data = doc.data();
        txs.push({ id: doc.id, ...data });
        if (data.type === 'income') {
          totalIncome += data.amount;
        } else {
          totalExpense += data.amount;
        }
        cData.push({ value: data.amount, label: new Date(data.date).getDate().toString() });
      });

      // Fetch Debts
      const qDebts = query(
        collection(db, 'debts'),
        where('userId', '==', user.uid)
      );
      const debtSnapshot = await getDocs(qDebts);
      let totalOwedToMe = 0;
      let totalIOwe = 0;

      debtSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.type === 'owed_to_me') {
          totalOwedToMe += data.amount;
        } else {
          totalIOwe += data.amount;
        }
      });

      // Fetch Budget
      const userSettingsRef = doc(db, 'user_settings', user.uid);
      const userSettingsSnap = await getDoc(userSettingsRef);
      if (userSettingsSnap.exists()) {
        setBudget(userSettingsSnap.data().monthlyBudget || 0);
      }

      setTransactions(txs);
      setIncome(totalIncome);
      setExpense(totalExpense);
      setChartData(cData.reverse());
      setBalance((totalIncome - totalExpense) + (totalOwedToMe - totalIOwe));
    } catch (error) {
      console.error("Error fetching data: ", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    fetchData();
  };

  const handleSaveBudget = async () => {
    if (!user || !newBudget) return;
    try {
      const amount = parseFloat(newBudget);
      await setDoc(doc(db, 'user_settings', user.uid), { monthlyBudget: amount }, { merge: true });
      setBudget(amount);
      setBudgetDialogVisible(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error saving budget: ", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const budgetProgress = budget > 0 ? Math.min(expense / budget, 1) : 0;
  const budgetColor = budgetProgress > 1 ? theme.colors.error : budgetProgress > 0.8 ? '#FFC107' : theme.colors.primary;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Animated.View entering={FadeInDown.duration(600).springify()}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={{ fontWeight: 'bold' }}>Dashboard</Text>
            <Text variant="bodyLarge" style={{ color: theme.colors.secondary }}>Welcome back!</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(600).springify()}>
          <Card style={styles.cardContainer}>
            <LinearGradient
              colors={['#1e1e1e', '#2c2c2c']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <Card.Content>
                <Text variant="titleMedium" style={{ color: 'white', opacity: 0.8 }}>Total Balance</Text>
                <Text variant="displaySmall" style={{ color: 'white', fontWeight: 'bold', marginBottom: 10 }}>
                  ₹{balance.toFixed(2)}
                </Text>
                
                {chartData.length > 0 && (
                  <View style={{ marginBottom: 10 }}>
                    <LineChart
                      data={chartData}
                      height={60}
                      width={screenWidth - 80}
                      hideDataPoints
                      hideAxesAndRules
                      curved
                      color="rgba(255,255,255,0.5)"
                      thickness={2}
                      startFillColor="rgba(255,255,255,0.3)"
                      endFillColor="rgba(255,255,255,0.01)"
                      startOpacity={0.5}
                      endOpacity={0.1}
                      areaChart
                    />
                  </View>
                )}

                <View style={styles.statsRow}>
                  <View>
                    <Text variant="labelMedium" style={{ color: '#a5d6a7' }}>Income</Text>
                    <Text variant="titleMedium" style={{ color: 'white' }}>+₹{income.toFixed(2)}</Text>
                  </View>
                  <View>
                    <Text variant="labelMedium" style={{ color: '#ef9a9a' }}>Expense</Text>
                    <Text variant="titleMedium" style={{ color: 'white' }}>-₹{expense.toFixed(2)}</Text>
                  </View>
                </View>
              </Card.Content>
            </LinearGradient>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(600).springify()}>
          <Card style={[styles.cardContainer, { marginTop: 16, backgroundColor: '#1e1e1e' }]}>
            <Card.Content>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text variant="titleMedium" style={{ fontWeight: 'bold', color: 'white' }}>Monthly Budget</Text>
                  {budget > 0 && (
                    <View style={{ backgroundColor: budgetColor, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                      <Text style={{ color: 'black', fontSize: 10, fontWeight: 'bold' }}>
                        {((expense / budget) * 100).toFixed(0)}%
                      </Text>
                    </View>
                  )}
                </View>
                <IconButton 
                  icon="pencil" 
                  size={18} 
                  iconColor="rgba(255,255,255,0.5)"
                  onPress={() => {
                    setNewBudget(budget.toString());
                    setBudgetDialogVisible(true);
                  }} 
                />
              </View>
              
              {budget > 0 ? (
                <View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)' }}>
                      Spent <Text style={{ color: 'white', fontWeight: 'bold' }}>₹{expense.toFixed(0)}</Text>
                    </Text>
                    <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)' }}>
                      of ₹{budget.toFixed(0)}
                    </Text>
                  </View>
                  <ProgressBar 
                    progress={budgetProgress} 
                    color={budgetColor} 
                    style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.1)' }} 
                  />
                  <Text variant="bodySmall" style={{ marginTop: 8, color: 'rgba(255,255,255,0.5)' }}>
                    {budget - expense > 0 
                      ? `₹${(budget - expense).toFixed(0)} remaining` 
                      : `Over budget by ₹${(expense - budget).toFixed(0)}`
                    }
                  </Text>
                </View>
              ) : (
                <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                  <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 12 }}>
                    Set a monthly budget to track your spending.
                  </Text>
                  <Button 
                    mode="outlined" 
                    onPress={() => setBudgetDialogVisible(true)}
                    textColor={theme.colors.primary}
                    style={{ borderColor: theme.colors.primary }}
                  >
                    Set Budget
                  </Button>
                </View>
              )}
            </Card.Content>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(600).springify()}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={{ fontWeight: 'bold' }}>Recent Transactions</Text>
            <Button mode="text" onPress={() => router.push('/(tabs)/analytics')}>See All</Button>
          </View>

          {loading ? (
            <ActivityIndicator style={{ marginTop: 20 }} />
          ) : (
            transactions.map((tx, index) => (
              <Animated.View key={tx.id} entering={FadeInUp.delay(index * 100).duration(400)}>
                <List.Item
                  title={tx.category || 'Uncategorized'}
                  description={new Date(tx.date).toLocaleDateString()}
                  left={props => <List.Icon {...props} icon={tx.type === 'income' ? 'arrow-up-circle' : 'arrow-down-circle'} color={tx.type === 'income' ? 'green' : 'red'} />}
                  right={() => (
                    <Text
                      variant="bodyLarge"
                      style={{
                        alignSelf: 'center',
                        color: tx.type === 'income' ? 'green' : 'red',
                        fontWeight: 'bold'
                      }}
                    >
                      {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                    </Text>
                  )}
                  style={styles.transactionItem}
                />
              </Animated.View>
            ))
          )}
        </Animated.View>
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
        onPress={() => {
          Haptics.selectionAsync();
          router.push('/modal');
        }}
      />

      <Portal>
        <Dialog visible={budgetDialogVisible} onDismiss={() => setBudgetDialogVisible(false)}>
          <Dialog.Title>Set Monthly Budget</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Budget Amount (₹)"
              value={newBudget}
              onChangeText={setNewBudget}
              keyboardType="numeric"
              mode="outlined"
              left={<TextInput.Affix text="₹" />}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setBudgetDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSaveBudget}>Save</Button>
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
    marginBottom: 24,
    marginTop: 40,
  },
  cardContainer: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent', // Let gradient show
  },
  gradientCard: {
    padding: 0,
    borderRadius: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionItem: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginBottom: 8,
    borderRadius: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
