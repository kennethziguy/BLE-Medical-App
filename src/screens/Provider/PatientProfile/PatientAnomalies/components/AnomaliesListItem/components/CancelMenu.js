import { View, Text,StyleSheet } from 'react-native'
import React,{useEffect,useState} from 'react'
import { TouchableOpacity } from 'react-native-gesture-handler'
import {Avatar,} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import {material} from 'react-native-typography'

export default function CancelButton({AnomalyItemData,navigation}){
    const [lengthOfRecording,setLengthOfRecording] = useState(0.1)

    useEffect(()=>{
      const seconds = (AnomalyItemData.getAllDataPointsList().length/33)/10
      setLengthOfRecording(seconds.toFixed(2))
    },[])
    return(
      <View style={{borderRadius:scale(2),borderBottomWidth:scale(3),marginLeft:scale(5),marginRight:scale(5),borderBottomColor:'grey'}}>
            <View style={{ flexDirection:'row',width:'100%',alignItems:'flex-end'}}>
              <TouchableOpacity onPress={()=>{
          
              navigation.goBack()
              }}>
            <Avatar 
                  source={require("../../../../../../../assets/icons/close.png")}
                  containerStyle={{}}

                  size='small'
                  avatarStyle={{
                    resizeMode:'contain',
                    tintColor:'grey',
                    width:'60%',
                    marginLeft:scale(10)
                  }}
              
                
                />    
            </TouchableOpacity>
            <Text style={{flex:1,color:'white',textAlign:'center',fontWeight:'bold',
                        fontSize:scale(18),
                        textDecorationColor:'grey',
                        paddingBottom:scale(5),
                        fontWeight:'900',
                        marginRight:scale(40)
                      }} >Add A Note</Text>
              
          
          </View>
        <View style={{justifyContent:'center',flex:1}}>
        <Text style={[{flex:1,color:'white',textAlign:'center',width:'100%'},material.captionWhite]}>The length of recording is {lengthOfRecording} seconds</Text>

        </View>
      </View>
    )
  }

  const styles = StyleSheet.create({

  })