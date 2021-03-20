import React,{useState} from 'react'
import { View, Text,Image,ScrollView,TouchableOpacity } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import RemoteDatabase from '../../database/RemoteDatabase'


function ProviderProfileScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [zipCode,setZipCode] = useState(userManager.getSignedUser_zip_code());
    const [country,setCountry] = useState(userManager.getSignedUser_country());
    
    
    

    
    return (
        <View style={{flex:1,backgroundColor:"black"}}> 
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
            <View style={{flex:3}}>
            <View >
                    <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                    <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                </View>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                <View style={{backgroundColor:"#43464B",height:"100%",margin:20}}>
                    
                    <Avatar
                        rounded
                        source={require("../../assets/icons/physician.png")}
                        containerStyle={{alignSelf:"center",marginTop:20}}
                        size='large'
                        />
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:10}}>{`${firstname} ${lastname}`}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:2}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={firstname}
                        placeholder={"First Name"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10,marginTop:10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setFirstName(text)
                        }}
                    />
                    <Input
                    value={lastname}
                    placeholder={"Last Name"} 
                    inputStyle={{color:"black",height:42}}
                    containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setLastName(text)
                    }}
                    />
                   <Text style={{fontSize:18,color:"white",padding:10}}>Area of Service</Text>
                   <Input
                        value={zipCode}
                        placeholder={"Zip Code"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setZipCode(text)
                        }}
                    />
                    <Input
                    value={country}
                    placeholder={"Country"} 
                    inputStyle={{color:"black",height:42}}
                    containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setCountry(text)
                    }}
                    />
                     
                    
                        
                    </View>
                </View>
               

            </ScrollView>
            </View>
           <View style={{flex:1,marginTop:7}}>
                <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                        title="Save"
                        titleStyle={{color:"black"}}
                        onPress={()=>{
                            const updatedUserProfile = props.userProfile;
                                updatedUserProfile['first_name'] = firstname;
                                updatedUserProfile['last_name'] = lastname;
                                updatedUserProfile['zip_code'] = zipCode;
                                updatedUserProfile['country'] = country;

                            RemoteDatabase.save_user_profile(updatedUserProfile,props.userSettings,props.token) 
                            store_user_information(updatedUserProfile)
                            props.navigation.goBack()
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10}}
                        title="Reset Password"
                        titleStyle={{color:"black"}}
                        onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}/>
                    
                    <CompanySignatureComponent />
           </View>
            </ScrollView>
        </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    userSettings:state.userDataStorageObject.userSettings,
    token: state.authRespObject.token
})
export default  connect(mapStateToProps,{store_user_information,update_auth_state})(ProviderProfileScreen)