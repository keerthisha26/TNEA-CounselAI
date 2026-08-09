import pandas as pd
import re

# Load 2024 TNEA dataset
file_path = "data/tneacutoff_2024_cutoffs.csv"

df = pd.read_csv(file_path)


# District names
districts = [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Salem",
    "Tiruchirappalli",
    "Trichy",
    "Tirunelveli",
    "Erode",
    "Vellore",
    "Namakkal",
    "Dindigul",
    "Virudhunagar",
    "Thanjavur",
    "Cuddalore",
    "Villupuram",
    "Kallakurichi",
    "Kancheepuram",
    "Kanchipuram",
    "Chengalpattu",
    "Tiruvallur",
    "Krishnagiri",
    "Dharmapuri",
    "Karur",
    "Pudukkottai",
    "Sivaganga",
    "Ramanathapuram",
    "Thoothukudi",
    "Tenkasi",
    "Theni",
    "Perambalur",
    "Ariyalur",
    "Nagapattinam",
    "Mayiladuthurai",
    "Tiruppur",
    "Tirupur",
    "Nilgiris",
    "Ranipet",
    "Tirupattur",
    "Kanyakumari",
    "Kanniyakumari",
    "Thiruvarur",
    "Tiruvarur",
    "Tiruvannamalai"
]


# Function to extract district
def extract_district(college_name):

    text = str(college_name)

    for district in districts:

        if re.search(
            r"\b" + re.escape(district) + r"\b",
            text,
            re.IGNORECASE
        ):
            return district

    return "Unknown"


# Create District column
df["District"] = df["College Name"].apply(extract_district)


# Standardize district names
district_map = {
    "Trichy": "Tiruchirappalli",
    "Tirupur": "Tiruppur",
    "Kanchipuram": "Kancheepuram",
    "Kanniyakumari": "Kanyakumari",
    "Tiruvarur": "Thiruvarur"
}

df["District"] = df["District"].replace(district_map)


# Save new dataset
output_file = "data/tnea_2024_with_district.csv"

df.to_csv(output_file, index=False)


print("District column added successfully!")

print("\nDistrict Count:")
print(df["District"].value_counts())

print("\nNew Dataset Shape:")
print(df.shape)