import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Alert, Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";

const PENALTY = 2;

type CD = {
  id: string;
  title: string;
  artist: string;
  copies: number;
};

type BorrowedCD = {
  id: string;
  title: string;
  borrower: string;
  borrowDate: string;
  dueDate: string;
};

export default function HomeScreen() {

  const [cds, setCds] = useState<CD[]>([]);
  const [borrowed, setBorrowed] = useState<BorrowedCD[]>([]);
  const [borrower, setBorrower] = useState("");
  const [income, setIncome] = useState(0);
  const [totalBorrowed, setTotalBorrowed] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData();
  }, [cds, borrowed, income, totalBorrowed]);

  const loadData = async () => {
    const cdsData = await AsyncStorage.getItem("cds");
    const borrowedData = await AsyncStorage.getItem("borrowed");
    const incomeData = await AsyncStorage.getItem("income");
    const totalData = await AsyncStorage.getItem("totalBorrowed");

    if (cdsData) setCds(JSON.parse(cdsData));
    else initializeCDs();

    if (borrowedData) setBorrowed(JSON.parse(borrowedData));
    if (incomeData) setIncome(parseFloat(incomeData));
    if (totalData) setTotalBorrowed(parseInt(totalData));
  };

  const saveData = async () => {
    await AsyncStorage.setItem("cds", JSON.stringify(cds));
    await AsyncStorage.setItem("borrowed", JSON.stringify(borrowed));
    await AsyncStorage.setItem("income", income.toString());
    await AsyncStorage.setItem("totalBorrowed", totalBorrowed.toString());
  };

  const initializeCDs = () => {
    setCds([
      { id: "1", title: "Thriller", artist: "Michael Jackson", copies: 3 },
      { id: "2", title: "Back in Black", artist: "ACDC", copies: 2 },
      { id: "3", title: "21", artist: "Adele", copies: 4 }
    ]);
  };

  const borrowCD = (cd: CD) => {

    if (!borrower) {
      Alert.alert("Enter borrower name");
      return;
    }

    if (cd.copies === 0) {
      Alert.alert("CD not available");
      return;
    }

    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(borrowDate.getDate() + 7);

    const record: BorrowedCD = {
      id: Date.now().toString(),
      title: cd.title,
      borrower,
      borrowDate: borrowDate.toDateString(),
      dueDate: dueDate.toDateString()
    };

    setBorrowed([...borrowed, record]);

    const updatedCDs = cds.map(c =>
      c.id === cd.id ? { ...c, copies: c.copies - 1 } : c
    );

    setCds(updatedCDs);

    setBorrower("");
    setTotalBorrowed(totalBorrowed + 1);
  };

  const returnCD = (item: BorrowedCD) => {

    const today = new Date();
    const due = new Date(item.dueDate);

    let penalty = 0;

    if (today > due) {
      const daysLate = Math.floor(
        (today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)
      );
      penalty = daysLate * PENALTY;
    }

    setIncome(income + penalty);

    const updatedBorrowed = borrowed.filter(b => b.id !== item.id);
    setBorrowed(updatedBorrowed);

    const updatedCDs = cds.map(cd =>
      cd.title === item.title ? { ...cd, copies: cd.copies + 1 } : cd
    );

    setCds(updatedCDs);

    Alert.alert("Returned", "Penalty: PHP " + penalty);
  };

  const calculatePenalty = (dueDate: string) => {

    const today = new Date();
    const due = new Date(dueDate);

    if (today <= due) return 0;

    const daysLate = Math.floor(
      (today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)
    );

    return daysLate * PENALTY;
  };

  return (

    <View style={styles.container}>

      <Text style={styles.title}>CD Borrowing System</Text>

      <Text>Total Income: PHP {income}</Text>
      <Text>Total Borrowed CDs: {totalBorrowed}</Text>

      <TextInput
        style={styles.input}
        placeholder="Borrower Name"
        value={borrower}
        onChangeText={setBorrower}
      />

      <Text style={styles.section}>Available CDs</Text>

      <FlatList
        data={cds}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text>{item.title} - {item.artist}</Text>
            <Text>Copies: {item.copies}</Text>
            <Button title="Borrow" onPress={() => borrowCD(item)} />
          </View>
        )}
      />

      <Text style={styles.section}>Borrowed CDs</Text>

      <FlatList
        data={borrowed}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardBorrowed}>
            <Text>{item.title}</Text>
            <Text>Borrower: {item.borrower}</Text>
            <Text>Borrow Date: {item.borrowDate}</Text>
            <Text>Due Date: {item.dueDate}</Text>
            <Text>Penalty: PHP {calculatePenalty(item.dueDate)}</Text>
            <Button title="Return" onPress={() => returnCD(item)} />
          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    marginTop: 40
  },

  title: {
    fontSize: 24,
    fontWeight: "bold"
  },

  section: {
    fontSize: 18,
    marginTop: 20,
    fontWeight: "bold"
  },

  input: {
    borderWidth: 1,
    padding: 8,
    marginVertical: 10
  },

  card: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: "#d4edda"
  },

  cardBorrowed: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: "#f8d7da"
  }

});