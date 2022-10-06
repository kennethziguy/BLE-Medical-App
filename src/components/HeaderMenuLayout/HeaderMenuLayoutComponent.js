import { View, Text } from 'react-native'
import React from 'react'
import { Input, Button, Avatar, Header } from 'react-native-elements'
import { scale } from 'react-native-size-matters'

export default function HeaderMenu({ navigation, title }) {
    return (
        <View >
            <Header
                leftComponent={{ icon: 'arrow-back', color: 'white', onPress: () => navigation.goBack() }}
                centerComponent={{ text: title, style: { color: 'white', fontWeight: 'bold', fontSize: scale(18) } }}
                containerStyle={{ backgroundColor: 'black', }}
            />

        </View>
    )
}