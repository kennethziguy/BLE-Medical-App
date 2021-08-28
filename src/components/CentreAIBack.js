import React from 'react'
import { View,Image,Pressable } from 'react-native'
import {TouchableOpacity} from 'react-native-gesture-handler'
import { scale } from 'react-native-size-matters'
import {Divider} from 'react-native-elements'


export default function CentreAIBack(props) {
    return (
        <View style={{flexDirection:"row"}}>
        <Pressable style={{alignSelf:"center",marginLeft:scale(20),width:scale(50),height:scale(50),zIndex:1,}}  onPressOut={()=>props.navigation.goBack()}>
            <Image style={{width:'50%',height:'50%',alignSelf:"center",marginTop:scale(10)}} source={require("../assets/icons/left-arrow.png")}/>
        </Pressable>
        <View style={[{height:scale(80),marginBottom:scale(10),flex:2,marginLeft:scale(-60),marginTop:scale(10)}]}>
        <Image  source={require("../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(67),width:scale(200),marginLeft:scale(-15)}}/>
        <Divider style={{height:scale(2),width:"70%",alignSelf:"center"}}/>
     </View>
      </View>
    )
}
