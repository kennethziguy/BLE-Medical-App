import React,{useState} from 'react'
import { View, Text,Image,ScrollView,TouchableOpacity } from 'react-native'
import {Divider,Button} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent';
import {connect} from 'react-redux'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import RemoteDatabase from '../../database/RemoteDatabase'
import {update_user_config} from '../../apis/userprofile/Profile'
 function DashboardSettingsScreen(props) {
    const [updatedSettings,setUpdatedSettings] = useState(false)

    let newSettingsList = [...props.userSettings];
    
    
     
    return (
        <View style={{flex:1,backgroundColor:"black"}}>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{height:"100%",paddingBottom:20}}> 
                <View >
                    <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                    <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                </View>
                <View style={{backgroundColor:"#43464B",height:"55%",margin:20}}>
                    <Text style={{color:"white",textAlign:"center",marginTop:10,marginBottom:10,fontSize:18}}>Dashboard Settings</Text>
                    <View style={{flex:2,flexWrap:"wrap",flexDirection:"row",justifyContent:"center"}}>
                        {
                            newSettingsList.map((setting,index)=>{
                                return(
                                   <TouchableOpacity key={index} onPress={()=>{
                                    newSettingsList[index].selected = !newSettingsList[index].selected;
                                    //    updateUserSettings(userSettingsList)
                                       setUpdatedSettings(!updatedSettings)
                                   }} style={{backgroundColor:setting.selected?setting.color:setting.defaultColor,padding:5,
                                   borderRadius:2,borderWidth:3,borderColor:"white",margin:2,width:"25%",height:"20%",justifyContent:"center"}}>
                                        <Text style={{textAlign:"center",color:"white"}}>{setting.type}</Text>
                                   </TouchableOpacity>
                                )
                            })
                        }
                    </View>
                </View>
                <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                    shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                    title="Save"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                        update_user_config({
                            user_settings:newSettingsList
                        },props.token)
                       
                        updateUserSettings(newSettingsList)
                        props.navigation.goBack()

                    }}/>
                    <CompanySignatureComponent/>
            </ScrollView>
        </View>
    )
}
const mapStateToProps = (state)=>({
    userSettings :state.userDataStorageObject.userSettings,
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token
})
export default connect(mapStateToProps,{updateUserSettings,store_user_information,update_auth_state})(DashboardSettingsScreen)