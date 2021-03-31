import React from 'react'
import { View, Image } from 'react-native'
import {Divider} from 'react-native-elements'

export default function CentreAI(props) {
    return (
    <View style={[{flex:1,marginTop:10},props.style]}>
        <Image  source={require("../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:77,width:224}}/>
        <Divider style={{height:2,marginRight:45,marginLeft:45}}/>
     </View>
    )
}
