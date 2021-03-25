import React,{useState} from 'react'
import { View, Text,Image,ScrollView,TouchableOpacity,KeyboardAvoidingView } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import RemoteDatabase from '../../database/RemoteDatabase'
import {connect} from 'react-redux';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile} from '../../apis/userprofile/Profile'


function PatientProfileScreen(props) {
    const userManager = new MainUserManagement(props.userProfile);
    const [weight,setWeight] = useState(userManager.getSignedUser_weight());
    const [heightinFeet,setHeightinFeet] = useState(userManager.getSignedUser_height_in_feet());
    const [heightinInches,setHeightinInches] = useState(userManager.getSignedUser_height_in_inches());
    const [genderSelectedIndex,setGenderSelectedIndex] = useState(userManager.getSignedUser_gender());
    const [age,setAge] = useState(userManager.getSignedUser_age())
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [zipCode,setZipCode] = useState(userManager.getSignedUser_zip_code());
    const [country,setCountry] = useState(userManager.getSignedUser_country())


    const genderButtons = ['Male', 'Female', 'Other'];
    
    return (
        <View style={{flex:1,backgroundColor:"black"}}> 
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
            <View style={{flex:3}}>
            <View >
                    <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                    <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                </View>
             <KeyboardAvoidingView behavior="height" enabled={true}> 
                <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                
                <View style={{backgroundColor:"#43464B",height:"100%",margin:20}}>
                    
                    <Avatar
                        rounded
                        source={require("../../assets/icons/stuart.png")}
                        containerStyle={{alignSelf:"center",marginTop:20}}
                        size='large'
                        />
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:10}}>{firstname + " " + lastname}</Text>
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
                    <Input
                        value = {zipCode}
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
                     <Divider style={{height:2,marginRight:30,marginLeft:30,marginTop:10}}/>
                        <View style={{flexDirection:"row",alignContent:"center",justifyContent:"center"}}>
                            <Text style={{color:"#8DC9AA",textAlign:"center",marginTop:5,marginRight:10,marginLeft:10}}>Doctor</Text>
                            <Avatar
                                rounded
                                source={require("../../assets/icons/physician.png")}
                                containerStyle={{alignSelf:"center",marginTop:5,marginRight:10,marginLeft:10}}
                                size='small'
                            />
                            <Text style={{color:"white",textAlign:"center",marginTop:5,marginRight:10,marginLeft:10}}>{"Dr. Phillip Oz\nCardiologist"}</Text>
                            <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:94, height:32,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                            shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10,marginRight:10,marginLeft:10}}
                            title="Choose"
                            titleStyle={{color:"black"}}
                            />
                            
                        </View>
                     <Divider style={{height:2,marginRight:30,marginLeft:30,marginTop:10}}/>
                     <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:240, height:44,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                            shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10,marginRight:10,marginLeft:10}}
                            title="Emergency Information"
                            titleStyle={{color:"black"}}
                            />
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{flex:1,color:"#8DC9AA",margin:5,marginTop:12,justifyContent:"center",textAlign:"center"}}>Gender</Text>
                            <ButtonGroup
                                onPress={index=>{
                                    setGenderSelectedIndex(index)
                                }}
                                selectedIndex={genderSelectedIndex}
                                buttons={genderButtons}
                                containerStyle={{height: 30,flex:5}}
                                selectedButtonStyle={{backgroundColor:"#8DC9AA"}}
                                selectedTextStyle={{color:"black"}}
                                />
                        </View>
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{color:"#8DC9AA",margin:5,marginTop:12,}}>Age</Text>
                            <Input
                                value={age}
                                placeholder={"45"}
                                inputStyle={{color:"black",height:42}}
                                onChangeText={(text)=>{
                                    if(!isNaN(text))
                                        setAge(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:79,height:29,marginBottom:20}}
                                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}
                               
                                
                                />
                        </View>
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{color:"#8DC9AA",margin:5,marginTop:12}}>Weight</Text>
                            <Input
                                value={weight}
                                placeholder={"195"}
                                inputStyle={{color:"black",height:42}}
                                onChangeText={(text)=>{
                                    if(!isNaN(text) )
                                        setWeight(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:79,height:29,marginBottom:20}}
                                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}/>

                            <Text style={{color:"white",margin:5,marginTop:12,fontSize:16}}>Pounds</Text>

                        </View>
                        <View style={{flexDirection:"row",marginTop:5}}>
                            <Text style={{color:"#8DC9AA",margin:5,marginTop:12}}>Height</Text>
                            <Input
                                value={heightinFeet}
                                placeholder={"5"}
                                inputStyle={{color:"black",height:42}}
                                onChangeText={(text)=>{
                                  
                                    if(!isNaN(text) )
                                        setHeightinFeet(text)
                                }}
                                containerStyle={{alignSelf:"flex-start",width:79,height:29}}
                                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}
                                />
                                 <Text style={{color:"white",margin:5,marginTop:12,fontSize:16}}>Feet</Text>
                                 <Input
                                    value={heightinInches}
                                    placeholder={ "11"}
                                    inputStyle={{color:"black",height:42}}
                                    onChangeText={(text)=>{
                                        if(!isNaN(text))
                                            setHeightinInches(text)
                                    }}
                                    containerStyle={{alignSelf:"flex-start",width:79,height:29}}
                                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",backgroundColor:"white"}}
                                />
                                 <Text style={{color:"white",margin:5,marginTop:12,fontSize:16}}>Inches</Text>
                        </View>
                        
                    </View>
                </View>
                
               

                </ScrollView>
            </KeyboardAvoidingView>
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
                                    updatedUserProfile['gender'] = genderSelectedIndex;
                                    updatedUserProfile['age'] = age;
                                    updatedUserProfile['weight'] = weight;
                                    updatedUserProfile['height_in_feet'] = heightinFeet;
                                    updatedUserProfile['height_in_inches'] = heightinInches;
                            update_user_profile(updatedUserProfile,props.token)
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
    userSettings :state.userDataStorageObject.userSettings,
    token: state.authRespObject.token
})
export default  connect(mapStateToProps,{updateUserSettings,store_user_information,update_auth_state})(PatientProfileScreen)