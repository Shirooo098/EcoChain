import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { router } from "expo-router";

export default function Login() {
  return (
    <View style={styles.container}>
      <View className="bg-primary h-2 w-20 rounded-full mb-4" />
      <Text style={styles.logo}>
        EcoChain
      </Text>

      <Text style={styles.subtitle}>
        Smart Recycling System
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace("/(tabs)/home" as any)}
      >
        <Text style={styles.buttonText}>
          Login
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    backgroundColor:"#F5F5F5"
  },

  logo:{
    fontSize:40,
    fontWeight:"bold",
    color:"#5FA8D3",
    marginBottom:10
  },

  subtitle:{
    fontSize:18,
    color:"#666",
    marginBottom:40
  },

  button:{
    backgroundColor:"#5FA8D3",
    paddingVertical:15,
    paddingHorizontal:70,
    borderRadius:12
  },

  buttonText:{
    color:"#fff",
    fontWeight:"bold",
    fontSize:18
  }

});