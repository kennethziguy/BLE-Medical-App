import React from 'react'
import { View, TouchableOpacity,Image } from 'react-native'
import { scale } from 'react-native-size-matters'
import {Divider} from 'react-native-elements'


export default function CentreAIBack(props) {
    return (
        <View style={{flexDirection:"row"}}>
        <TouchableOpacity style={{alignSelf:"center",marginLeft:scale(20)}} onPress={()=>props.navigation.goBack()}>
            <Image style={{width:scale(30),height:scale(20),marginTop:scale(20)}} source={require("../assets/icons/left-arrow.png")}/>
        </TouchableOpacity>
        <View style={[{height:scale(80),marginBottom:scale(10),flex:2,marginLeft:scale(-30),marginTop:scale(20)}]}>
        <Image  source={require("../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(77),width:scale(224)}}/>
        <Divider style={{height:scale(2),width:"70%",alignSelf:"center"}}/>
     </View>
      </View>
    )
}
