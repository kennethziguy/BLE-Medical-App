import React from 'react'
import { Platform } from 'react-native'
import { View, Text } from 'react-native'
import { AddPostalCodeAndroid } from './AddPostalCodeAndroid.js'
import { AddPostalCodeIOS } from './AddPostalCodeIOS.js'

export function AddPostalCode() {
   return (Platform.OS === 'android'?AddPostalCodeAndroid:AddPostalCodeIOS)
}
