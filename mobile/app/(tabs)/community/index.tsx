import { View, Text, StyleSheet } from "react-native";

export default function Community() {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Welcome to EcoChain 
      </Text>

      <Text style={styles.subtitle}>
        Community Screen
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    backgroundColor:"#fff"
  },

  title:{
    fontSize:30,
    fontWeight:"bold",
    color:"#5FA8D3"
  },

  subtitle:{
    marginTop:10,
    fontSize:18,
    color:"#666"
  }

});