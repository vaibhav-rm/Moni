import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import { ActivityIndicator, Card, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebaseConfig';

const screenWidth = Dimensions.get('window').width;

export default function Analytics() {
  const theme = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [period, setPeriod] = useState('month');
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [categoryData, setCategoryData] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [user, period]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // In a real app, filter by date based on 'period'
      const q = query(
        collection(db, 'transactions'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const txs: any[] = [];
      let totalIncome = 0;
      let totalExpense = 0;
      const catMap: Record<string, number> = {};

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        txs.push({ id: doc.id, ...data });
        if (data.type === 'income') {
          totalIncome += data.amount;
        } else {
          totalExpense += data.amount;
          if (catMap[data.category]) {
            catMap[data.category] += data.amount;
          } else {
            catMap[data.category] = data.amount;
          }
        }
      });

      setTransactions(txs);
      setIncome(totalIncome);
      setExpense(totalExpense);

      const pieData = Object.keys(catMap).map((key, index) => ({
        value: catMap[key],
        color: getRandomColor(index),
        text: key, // For legend or label
        label: key
      }));
      setCategoryData(pieData);

    } catch (error) {
      console.error("Error fetching analytics: ", error);
    } finally {
      setLoading(false);
    }
  };

  const getRandomColor = (index: number) => {
    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
    return colors[index % colors.length];
  };

  const barData = [
    { value: income, label: 'Income', frontColor: '#4caf50' },
    { value: expense, label: 'Expense', frontColor: '#f44336' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.header}>Analytics</Text>

        <SegmentedButtons
          value={period}
          onValueChange={setPeriod}
          buttons={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
          style={styles.periodSelector}
        />

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : (
          <>
            <Card style={styles.chartCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.cardTitle}>Income vs Expense</Text>
                <View style={{ alignItems: 'center' }}>
                  <BarChart
                    data={barData}
                    barWidth={40}
                    noOfSections={4}
                    barBorderRadius={4}
                    frontColor="lightgray"
                    yAxisThickness={0}
                    xAxisThickness={0}
                    height={200}
                    width={screenWidth - 64} // Adjusted width: Screen width - (padding * 2 + card padding * 2)
                    yAxisLabelPrefix="₹"
                    isAnimated
                  />
                </View>
              </Card.Content>
            </Card>

            <Card style={styles.chartCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.cardTitle}>Expense Breakdown</Text>
                {categoryData.length > 0 ? (
                  <View style={{ alignItems: 'center' }}>
                    <PieChart
                      data={categoryData}
                      donut
                      showGradient
                      sectionAutoFocus
                      radius={90}
                      innerRadius={60}
                      innerCircleColor={theme.colors.elevation.level1}
                      centerLabelComponent={() => {
                        return (
                          <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                            <Text variant="titleLarge">₹{expense.toFixed(0)}</Text>
                            <Text variant="bodySmall">Total</Text>
                          </View>
                        );
                      }}
                    />
                    <View style={styles.legendContainer}>
                      {categoryData.map((item, index) => (
                        <View key={index} style={styles.legendItem}>
                          <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                          <Text variant="bodySmall">{item.label} ({((item.value / expense) * 100).toFixed(0)}%)</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : (
                  <Text style={{ textAlign: 'center', marginTop: 20 }}>No expense data</Text>
                )}
              </Card.Content>
            </Card>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginTop: 40,
    marginBottom: 16,
    fontWeight: 'bold',
  },
  periodSelector: {
    marginBottom: 24,
  },
  chartCard: {
    marginBottom: 24,
    backgroundColor: '#1e1e1e',
  },
  cardTitle: {
    marginBottom: 16,
    color: 'white',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
});
