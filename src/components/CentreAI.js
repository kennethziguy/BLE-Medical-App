import React from 'react'
import { View, Image } from 'react-native'
import {Divider} from 'react-native-elements'
import { scale } from 'react-native-size-matters'

export default function CentreAI(props) {
    return (
    <View style={[{height:scale(100),marginTop:scale(20)},props.style]}>
        <Image  source={require("../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(77),width:scale(224)}}/>
        <Divider style={{height:scale(2),marginRight:scale(45),marginLeft:scale(45)}}/>
     </View>
    )
}
