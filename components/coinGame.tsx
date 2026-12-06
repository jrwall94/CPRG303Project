import { Button, StyleSheet, Text, View,Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GameHeader from "./gameHeader";
import { COLORS } from "../constants/colors";
import { useState } from "react";

type GamePlaceholderProps = {
  title: string;
};

export default function CoinGame({ title }: GamePlaceholderProps) {
  const [score,setScore] = useState(0)
  const [flip,setFlip] = useState('');
  function getFlip(){
    const randNum =Math.floor(Math.random()*2);
    if (randNum==0){
      return 'heads'
    }else{
      return 'tails'
    }
  }
  
  function flipHandler(choice:string){
    const flip = getFlip();
    setFlip(flip)
    if (choice==flip){
      setScore(score+1);
    }else{
      setScore(0);
    }
  }
  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <GameHeader title={title}  score={score} />
      <View style={styles.content}>
        <Text style={styles.message}>How many coin flips can you predict?</Text>
        <View style={styles.scoreBG}>
          <Text style={styles.score}>{score}</Text>
        </View>
        <View>
        {flip=='' ?<View></View>:flip=='tails' ? <Image source={require('../images/tails.jpg')}/>: <Image source={require('../images/heads.jpg')}/>}
        {flip=='' ? <Text>Make your choice</Text>:<Text>The coin landed on {flip}</Text>}
        </View>       
        <View style={styles.buttons}>
          <Button title="Heads" onPress={() => flipHandler('heads')}/>
            <Button title="Tails" onPress={() => flipHandler('tails')}/>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBackground,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  message: {
    fontSize: 20,
    color: "#000000",
  },
  score: {
    fontSize: 20,
    color: "#ffffff",
    fontWeight: 'bold'
  },
  scoreBG: {
    paddingHorizontal: 5,
    borderColor: "#000000",
    borderWidth: 2,
    backgroundColor: "#000000",
    borderRadius: 10
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  }
});
