import React,{useEffect,useState} from 'react'
import { View, FlatList,Text,TouchableOpacity } from 'react-native'
import { download_profile_img_from_aos, search_for_providers_aos } from '../../apis/centrePatient/CentrePatient'
import CentreAI from '../../components/CentreAI'
import {connect} from 'react-redux'
import { update_auth_state } from '../../redux/actions/AuthActions/authActions'
import { ListItem, Avatar, colors } from 'react-native-elements'
import { AreaOfService } from '../../model/Utils/AreaOfService'

function ChooseProviderScreen(props) {
    const [providerList,setProviderList] = useState([])
    const {countryId,zipCode} = props.route.params;
    
    
    
    useEffect(()=>{
        search_for_providers_aos(props.token,countryId,zipCode).then((providers)=>{
            const promises = []
            providers.forEach((value)=>{
               const newImage =  download_profile_img_from_aos(props.token,countryId,value.aos_id);
               promises.push(newImage)
            })
            Promise.all(promises).then((results)=>{
                providers.forEach((provider,index)=>{
                    provider.profile_image =  results[index]
                })
                setProviderList(providers)
            }).catch((err)=>{
                console.log("err images",err)
            })
            // console.log("result data",promises)
           
        }).catch((err)=>{
            console.log("No providers available",err)
        })
    },[props.navigation])


       function renderItem(dataItem) {
        return(
            <ListItem bottomDivider>
            <Avatar 
            rounded
            size="medium"
            source={{uri: dataItem.item.profile_image.length === 0? require("../../assets/icons/doctor.png"):`data:image/png;base64,${dataItem.item.profile_image}`}} />
            <ListItem.Content>
            <ListItem.Title>{dataItem.item.profile.first_name} {dataItem.item.profile.last_name}</ListItem.Title>
            <ListItem.Subtitle>{dataItem.item.profile.zip_code},{AreaOfService[dataItem.item.profile.country]}</ListItem.Subtitle>
            {dataItem.item.associated === true?
            <TouchableOpacity style={{padding:15,borderRadius:10,backgroundColor:"#8DC9AA",position:"absolute",left:"75%"}}
                onPress={()=>{
                    const object = Object.assign({}, dataItem.item); 
                    const pic = object.profile_image;
                    delete object["profile_image"]
                    props.navigation.navigate("PatientProfileScreen",{selectedProvider:object,selectedProviderImg: pic})
                    }}>
            <Text style={{color:"white"}}>Choose</Text>
            </TouchableOpacity>:
            dataItem.item.request_pending === true?
            <TouchableOpacity style={{padding:15,borderRadius:10,backgroundColor:"grey",position:"absolute",left:"75%"}}>
                <Text style={{color:"white"}}>Pending</Text>
            </TouchableOpacity>
            :<TouchableOpacity style={{padding:15,borderRadius:10,backgroundColor:"#BB2020",position:"absolute",left:"75%"}}>
                <Text style={{color:"white"}}>Request</Text>
            </TouchableOpacity>
            }
            </ListItem.Content>
        </ListItem>
        )
       }
       
    function keyExtractor(item, index){
        return index.toString()
    }
    return (
        <View style={{flex:1,backgroundColor:"black"}}>
            <CentreAI style={{}}/>
            <Text style={{fontSize:24,color:"white",alignSelf:"center"}}>Choose a provider</Text>
            <FlatList
                keyExtractor={(item,index)=>keyExtractor(item,index)}
                data={providerList}
                renderItem={(item)=>renderItem(item)}
                style={{flex:1,margin:10}}
                />
        </View>
    )
}
const mapStateToProps = (state)=>({
    token: state.authRespObject.token,
})
export default connect (mapStateToProps,{update_auth_state})(ChooseProviderScreen)