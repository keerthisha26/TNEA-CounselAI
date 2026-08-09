import pandas as pd

import re

df = pd.read_csv("data/tnea_2024_with_district.csv")

unknown = df[df["District"] == "Unknown"].copy()

def extract_pincode(text):
    match = re.search(r"\b\d{6}\b", str(text))

    if match:
        return match.group()

    return "No PIN"

unknown["PIN Code"] = unknown["College Name"].apply(extract_pincode)

print("Unknown rows:", len(unknown))

print("\nPIN Code Count:\n")
print(unknown["PIN Code"].value_counts())

print("\nSample Unknown Records:\n")
print(
    unknown[["College Name", "PIN Code"]]
    .drop_duplicates()
    .head(30)
    .to_string(index=False)
)
pin_to_district = {
    "601206": "Thiruvallur",
    "631203": "Thiruvallur",
    "600062": "Thiruvallur",
    "601102": "Thiruvallur",
    "601201": "Thiruvallur",
    "602024": "Thiruvallur",

    "606902": "Tiruvannamalai",
    "604505": "Tiruvannamalai",
    "632326": "Tiruvannamalai",

    "630004": "Sivagangai",
    "630561": "Sivagangai",
    "630301": "Sivagangai",
    "630006": "Sivagangai",

    "629204": "Kanyakumari",
    "629003": "Kanyakumari",

    "627114": "Tirunelveli",

    "628503": "Thoothukudi",
    "628102": "Thoothukudi",

    "610204": "Nagapattinam"
}

print("\nPIN → District Mapping:\n")
print(pin_to_district)

unknown["District"] = unknown["PIN Code"].map(pin_to_district)

print("\nUpdated Districts:\n")
print(
    unknown[["College Name", "PIN Code", "District"]]
    .head(30)
    .to_string(index=False)
)
for index in unknown.index:
    df.loc[index, "District"] = unknown.loc[index, "District"]

print("\nRemaining Unknown:", (df["District"] == "Unknown").sum())
df.to_csv("data/tnea_2024_final.csv", index=False)

final_df = pd.read_csv("data/tnea_2024_final.csv")

print("\nFinal Dataset Shape:", final_df.shape)
print("\nDistrict Count:")
print(final_df["District"].value_counts())
print("\nRemaining Unknown:", (final_df["District"] == "Unknown").sum())