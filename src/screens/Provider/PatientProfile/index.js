import { View, Text,SafeAreaView } from 'react-native'
import React, { useEffect, useState } from 'react'
import CentreAIBack from '../../../components/CentreAIBack'
import { store } from '../../../redux'

export default function MyPatientProfileScreen(props) {
  const [patientProfile,setPatientProfile] = useState()

  useEffect(()=>{
    setPatientProfile(store.getState().myPatientReducer.myPatientProfile)
  },[props.navigation])

  return (
    <View style={{flex:1,backgroundColor:"#000000"}}>
           <SafeAreaView style={{flex:1}} >

               <CentreAIBack navigation ={props.navigation}/>

            </SafeAreaView>
    </View>
  )
}