import React from 'react'
import { View, Text } from 'react-native'
import { BlurView, VibrancyView } from "@react-native-community/blur";
import {Center,Spinner} from 'native-base'
export default function LoadingSpinner(props) {
    return (
        <BlurView
        style={{height:'100%'}}
        blurType="dark"
        blurAmount={50}
        reducedTransparencyFallbackColor="dark">

        <Center flex={1}>
            <Spinner color={"gray.900", "gray.100"} />
            </Center>
        </BlurView>

    )
}
