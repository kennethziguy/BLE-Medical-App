import React from 'react'
import { View, Text } from 'react-native'
import { scale } from 'react-native-size-matters'

export default function CompanySignatureComponent(props) {
    return (
        <Text style={[{alignSelf:"flex-start",color:"white",margin:'5%',marginTop:scale(40),fontSize:scale(9)},props.style]}>Copyright (c) NumberOne AI, Inc.</Text>
    )
}
