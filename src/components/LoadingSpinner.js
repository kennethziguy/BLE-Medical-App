import React from 'react'
import { View, Text,ActivityIndicator } from 'react-native'
import { BlurView, VibrancyView } from "@react-native-community/blur";
import {Center,Spinner} from 'native-base'
import { scale } from 'react-native-size-matters';
import { Platform } from 'react-native';
export default function LoadingSpinner(props) {
    return (
        <BlurView
        style={{height:'100%',width:'100%',flexDirection:"column",justifyContent:"center",alignContent:'center',alignItems:'center'}}
        blurType="dark"
        blurAmount={5}
        reducedTransparencyFallbackColor="dark">

                <View style={{height:'100%',width:'100%',alignItems:'center',padding: 10,justifyContent: "center",flexDirection: "column",backgroundColor:"rgba(118, 119, 123,0.1)"}}>
                    <Spinner animating={true} size="large" color='#999999' />
                </View>
        </BlurView>

    )
}
