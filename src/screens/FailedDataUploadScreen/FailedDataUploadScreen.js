import React from 'react'
import { View, Text,ImageBackground,TouchableOpacity } from 'react-native'
import { scale } from 'react-native-size-matters'
import { Button } from 'react-native-elements';
import { has_data_upload_ceased_due_internet } from '../../redux/actions/UserDataStorageActions/actions';

export default function FailedDataUploadScreen(props) {
    return (
       <ImageBackground source={require("../../assets/images/failed_data_upload.jpg")} style={{flex:1}}>
            <View style={{flex:1}}>
                <View style={{flex:1.5}}></View>
                <View style={{flex:1}}>
                    <Text style={{textAlign:"center",fontSize:scale(20),color:"white",paddingBottom:scale(30),fontWeight:"bold"}}>Data upload failure</Text>
                    <Text style={{color:"white",fontSize:scale(12),textAlign:"center"}}>We have stopped uploading your medical data to your physician due to a sudden lost of Internet or Bluetooth connection</Text>
                    <Text style={{marginTop:scale(12),color:"white",fontSize:scale(12),textAlign:"center"}}>Turn your Internet and Bluetooth connection back on and continue sending your medical data</Text>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:scale(255), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2),elevation:scale(2),alignSelf:"center",marginTop:scale(25)}} 
                                onPress={()=>{
                                    has_data_upload_ceased_due_internet(false);
                                }}
                                titleStyle={{color:"white"}}
                                title="Okay"
                                titleStyle={{color:"black",textAlign:"center"}}
                                />
                </View>
               
            </View>
       </ImageBackground>
    )
}
